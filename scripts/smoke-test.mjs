#!/usr/bin/env node
/**
 * smoke-test.mjs - run the same yarn commands with the ORIGINAL build (vendor/package, from the
 * npm tarball) and with the REBUILT one (dist/, from Rolldown) and compare the results:
 * exit code, stdout, stderr, package.json, yarn.lock and the file tree of node_modules.
 *
 *   node scripts/smoke-test.mjs                run the offline suite (local file: package, no network needed)
 *   node scripts/smoke-test.mjs --online       add steps that talk to the npm registry
 *   node scripts/smoke-test.mjs --dist=dist-min  test another output directory
 *
 * Needs `npm run fetch` (original) and `npm run build` (rebuilt) first.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const online = argv.includes('--online');
const distArg = argv.find((a) => a.startsWith('--dist='));
const DIST = path.resolve(ROOT, distArg ? distArg.slice('--dist='.length) : 'dist');

const CLI = {
  original: path.join(ROOT, 'vendor', 'package', 'bin', 'yarn.js'),
  rebuilt: path.join(DIST, 'bin', 'yarn.js'),
};
for (const [label, file] of Object.entries(CLI)) {
  if (!fs.existsSync(file)) {
    console.error(`missing ${label} build: ${file}  (run npm run fetch / npm run build)`);
    process.exit(2);
  }
}

/* ------------------------------------------------------------------ workspace */

// Fixture binaries point at this very node instead of "#!/usr/bin/env node": the latter does not
// exist on Termux/Android (no /usr/bin/env), which made the `create echo` steps fail there in
// both builds even though yarn itself was fine. A shebang interpreter path cannot contain
// spaces, so fall back to env in that (rare) case.
const NODE_SHEBANG = /[ \t]/.test(process.execPath) ? '#!/usr/bin/env node' : `#!${process.execPath}`;

function makeWorkspace(label) {
  // keep both forms: on Windows os.tmpdir() is usually the short 8.3 name (RUNNER~1) while
  // realpath resolves it to the long one, and yarn may print either
  const rawRoot = fs.mkdtempSync(path.join(os.tmpdir(), `yarn-smoke-${label}-`));
  const root = fs.realpathSync(rawRoot);
  const ws = {
    root,
    rawRoot,
    home: path.join(root, 'home'),
    cache: path.join(root, 'cache'),
    app: path.join(root, 'app'),
    pkg: path.join(root, 'local-pkg'),
    echo: path.join(root, 'create-echo'),
    prefix: path.join(root, 'prefix'), // yarn's "global prefix": global binaries go to <prefix>/bin
  };
  for (const dir of [ws.home, ws.cache, ws.app, ws.pkg, ws.echo, path.join(ws.prefix, 'bin')]) {
    fs.mkdirSync(dir, { recursive: true });
  }

  // a create-* package that prints the arguments it gets as JSON; `yarn link` makes it available to
  // `yarn create echo ...` without a registry
  fs.writeFileSync(
    path.join(ws.echo, 'package.json'),
    JSON.stringify({ name: 'create-echo', version: '1.0.0', bin: { 'create-echo': './bin.js' } }, null, 2) + '\n',
  );
  fs.writeFileSync(path.join(ws.echo, 'bin.js'), `${NODE_SHEBANG}\nconsole.log(JSON.stringify(process.argv.slice(2)));\n`);
  fs.chmodSync(path.join(ws.echo, 'bin.js'), 0o755);

  // a tiny package that is installed through a file: dependency (works without network)
  fs.writeFileSync(
    path.join(ws.pkg, 'package.json'),
    JSON.stringify(
      {
        name: 'local-pkg',
        version: '1.0.0',
        main: 'index.js',
        bin: { 'local-pkg-bin': './cli.js' },
        scripts: { postinstall: 'node -e "console.log(\'postinstall ran\')"' },
      },
      null,
      2,
    ) + '\n',
  );
  fs.writeFileSync(path.join(ws.pkg, 'index.js'), "module.exports = { hello: 'world' };\n");
  fs.writeFileSync(path.join(ws.pkg, 'cli.js'), `${NODE_SHEBANG}\nconsole.log('local-pkg-bin ok');\n`);
  fs.chmodSync(path.join(ws.pkg, 'cli.js'), 0o755);
  return ws;
}

function envFor(ws) {
  const env = { ...process.env };
  for (const key of Object.keys(env)) if (/^(npm_|yarn_)/i.test(key)) delete env[key];
  // the original build skips its Corepack check when these are set; the comparison must not depend on them
  delete env.COREPACK_ROOT;
  delete env.SKIP_YARN_COREPACK_CHECK;
  return Object.assign(env, {
    HOME: ws.home,
    USERPROFILE: ws.home,
    XDG_CONFIG_HOME: path.join(ws.home, '.config'),
    // Windows: yarn keeps its global/link state under %LOCALAPPDATA% - without this the
    // original and rebuilt runs would share it (a link left by one run is seen by the other)
    LOCALAPPDATA: path.join(ws.home, 'AppData', 'Local'),
    APPDATA: path.join(ws.home, 'AppData', 'Roaming'),
    YARN_CACHE_FOLDER: ws.cache,
    // `yarn link` / `yarn global` / `yarn create` keep state outside the project. Keep all of it inside the
    // temporary workspace, whoever runs the test:
    //  - as root yarn would use /usr/local/share instead of $HOME, unless it believes it runs under fakeroot
    //  - without a prefix yarn puts global binaries into /usr/local/bin when that is writable
    FAKEROOTKEY: '1',
    PREFIX: ws.prefix,
    YARN_IGNORE_PATH: '1',
    NO_COLOR: '1',
    FORCE_COLOR: '0',
    CI: '1',
  });
}

/**
 * literal path -> regex: any case (Windows paths are case-insensitive), either separator, and
 * any run of them (JSON-style output escapes a backslash as two: 'C:\\Users\\...').
 */
function pathPattern(p) {
  return p
    .split(/[\\/]+/)
    .filter(Boolean)
    .map((segment) => segment.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('[\\\\/]+');
}

function normalize(text, ws) {
  let out = text.replace(/\x1b\[[0-9;]*[A-Za-z]/g, '');
  // both forms of the workspace path: realpath (long) and the raw mkdtemp name (short 8.3 on Windows)
  for (const p of new Set([ws.root, ws.rawRoot])) {
    if (p) out = out.replace(new RegExp(pathPattern(p), 'gi'), '<TMP>');
  }
  return out
    .replace(/Done in \d+(\.\d+)?s\./g, 'Done in <t>s.')
    .replace(/yarn--\d+-[\d.]+/g, 'yarn--<id>')
    // Node prefixes its own warnings with the pid: "(node:4865) [DEP0169] DeprecationWarning: ..."
    // (newer Node versions warn about url.parse(), which yarn itself calls). The text must match, the pid cannot.
    .replace(/\(node:\d+\)/g, '(node:<pid>)');
}

// Node's deprecation warnings: "(node:123) [DEP0169] DeprecationWarning: ..." plus, after the first one,
// "(Use `node --trace-deprecation ...` to show where the warning was created)".
// The original prints some of them on Node 24 (url.parse(), spawn with shell: true) and the rebuilt yarn is
// fixed not to (README: "Deprecation warning บน Node 24"), so these lines are taken out of the text that is
// compared; which codes each build printed is recorded and checked separately.
const DEPRECATION_LINE = /^\(node:\d+\) \[(DEP\d+)\] DeprecationWarning:.*\r?\n/gm;
const DEPRECATION_HINT = /^\(Use `node --trace-deprecation \.\.\.` to show where the warning was created\)\r?\n/gm;

/* Commands removed from this build (see scripts/extract.mjs: REMOVED_COMMANDS). They are stubbed
 * with yarn's own "useless" command shape, so `yarn --help` no longer lists them; the --otp
 * option is gone with OTP support too. Those help lines are the only intended differences in
 * the help output and are stripped before comparing.
 * `whoami` is not removed: it never existed in yarn 1.22.22 and falls through to `yarn run` in
 * both builds (covered as a regular step below). */
const REMOVED_COMMANDS = ['access', 'login', 'logout', 'owner', 'publish', 'tag', 'team'];
const REMOVED_FROM_HELP = new RegExp(`^ *- (${REMOVED_COMMANDS.join('|')}) *\\r?\\n`, 'gm');
// OTP support is removed too, so the global --otp option no longer exists and is not printed
// in any help page (it appears in --help, add --help, install --help, ...).
const OTP_FROM_HELP = /^ *--otp <otpcode> *one-time password for two factor authentication *\r?\n/gm;
// `yarn dlx` is new in this build, so the rebuilt --help lists it and the original does not
const ADDED_TO_HELP = /^ *- dlx *\r?\n/gm;
const stripRemovedCommandsFromHelp = (args, text, rawHelp) => {
  if (rawHelp) return text; // the intended-difference checks below look at the untouched help text
  const withoutIntended = text.replace(OTP_FROM_HELP, '').replace(ADDED_TO_HELP, '');
  return args.length === 1 && args[0] === '--help' ? withoutIntended.replace(REMOVED_FROM_HELP, '') : withoutIntended;
};

function run(label, ws, args, cwd, rawHelp = false) {
  const result = spawnSync(process.execPath, [CLI[label], ...args], {
    cwd: cwd || ws.app,
    env: envFor(ws),
    encoding: 'utf8',
    timeout: 180000,
  });
  const stderr = result.stderr || '';
  return {
    status: result.status,
    signal: result.signal,
    stdout: stripRemovedCommandsFromHelp(args, normalize(result.stdout || '', ws), rawHelp),
    stderr: normalize(stderr.replace(DEPRECATION_LINE, '').replace(DEPRECATION_HINT, ''), ws),
    deprecations: [...stderr.matchAll(DEPRECATION_LINE)].map((m) => m[1]),
  };
}

function listTree(dir, base = dir) {
  const lines = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const full = path.join(dir, entry.name);
    const rel = path.relative(base, full);
    if (entry.isSymbolicLink()) lines.push(`${rel} -> ${fs.readlinkSync(full)}`);
    else if (entry.isDirectory()) lines.push(`${rel}/`, ...listTree(full, base));
    else lines.push(rel);
  }
  return lines;
}

function snapshot(ws) {
  const read = (file) => (fs.existsSync(file) ? normalize(fs.readFileSync(file, 'utf8'), ws) : '(missing)');
  const modules = path.join(ws.app, 'node_modules');
  return [
    '== package.json ==',
    read(path.join(ws.app, 'package.json')),
    '== yarn.lock ==',
    read(path.join(ws.app, 'yarn.lock')),
    '== node_modules ==',
    fs.existsSync(modules) ? listTree(modules).join('\n') : '(missing)',
  ].join('\n');
}

/* ---------------------------------------------------------------------- steps */

const editPackageJson = (ws) => {
  const file = path.join(ws.app, 'package.json');
  const json = JSON.parse(fs.readFileSync(file, 'utf8'));
  json.scripts = { hello: `node -e "console.log(require('local-pkg').hello)" && yarn --version` };
  fs.writeFileSync(file, JSON.stringify(json, null, 2) + '\n');
};

const tarballListing = (ws) => {
  const file = path.join(ws.root, 'out.tgz');
  const r = spawnSync('tar', ['-tzf', file], { encoding: 'utf8' });
  return (r.stdout || '').split('\n').sort().join('\n');
};

const steps = [
  { name: '--version', args: ['--version'] },
  { name: '--help', args: ['--help'] },
  { name: 'add --help', args: ['add', '--help'] },
  { name: 'install --help', args: ['install', '--help'] },
  { name: 'unknown command (exit code 1)', args: ['definitely-not-a-command'] },
  { name: 'whoami (never existed in yarn 1; falls through to run, same in both)', args: ['whoami'] },
  { name: 'config list', args: ['config', 'list'] },
  { name: 'config get registry', args: ['config', 'get', 'registry'] },
  { name: 'bin', args: ['bin'] },
  { name: 'cache dir', args: ['cache', 'dir'] },
  { name: 'versions', args: ['versions'] },
  { name: 'init -y', args: ['init', '-y'], after: editPackageJson },
  { name: 'add file: dependency', args: ['add', 'file:../local-pkg'], snapshot: true },
  { name: 'list --depth=0', args: ['list', '--depth=0'] },
  { name: 'why local-pkg', args: ['why', 'local-pkg'] },
  { name: 'check --integrity', args: ['check', '--integrity'] },
  { name: 'run hello (lifecycle env + nested yarn)', args: ['run', 'hello'] },
  { name: 'run local-pkg-bin', args: ['run', 'local-pkg-bin'] },
  { name: 'exec', args: ['exec', 'node', '-e', 'console.log(6*7)'] },
  { name: 'link create-echo', args: ['link'], cwd: (ws) => ws.echo },
  { name: 'create echo one two (runs the linked create-echo)', args: ['create', 'echo', 'one', 'two'] },
  { name: 'licenses list', args: ['licenses', 'list'] },
  { name: 'install --frozen-lockfile', args: ['install', '--frozen-lockfile'], snapshot: true },
  {
    name: 'pack (tar + gzip)',
    args: (ws) => ['pack', '--filename', path.join(ws.root, 'out.tgz')],
    cwd: (ws) => ws.pkg,
    extra: tarballListing,
  },
  { name: 'remove local-pkg', args: ['remove', 'local-pkg'], snapshot: true },
];

if (online) {
  steps.push(
    { name: '[online] add left-pad@1.3.0', args: ['add', 'left-pad@1.3.0'], snapshot: true },
    { name: '[online] info left-pad version', args: ['info', 'left-pad@1.3.0', 'version'] },
    { name: '[online] list --depth=0', args: ['list', '--depth=0'] },
    { name: '[online] why left-pad', args: ['why', 'left-pad'] },
    { name: '[online] audit', args: ['audit'] },
  );
  // create-vite comes from the registry with a "#!/usr/bin/env node" shebang. On a system
  // without /usr/bin/env (Termux/Android) neither build can start it, and the only difference
  // would be the error text (the original spawns through a shell) - not what this step is for.
  if (process.platform === 'win32' || fs.existsSync('/usr/bin/env')) {
    steps.push({ name: '[online] create vite -- --help (spawns with shell: true)', args: ['create', 'vite', '--', '--help'] });
  } else {
    console.log('note: skipping "[online] create vite -- --help": no /usr/bin/env, the downloaded bin cannot start here');
  }
}

/* ----------------------------------------------------------------------- main */

function execute(label) {
  const ws = makeWorkspace(label);
  const results = [];
  for (const step of steps) {
    const args = typeof step.args === 'function' ? step.args(ws) : step.args;
    const cwd = step.cwd ? step.cwd(ws) : ws.app;
    const r = run(label, ws, args, cwd);
    if (step.extra) r.extra = step.extra(ws);
    if (step.snapshot) r.snapshot = snapshot(ws);
    if (step.after) step.after(ws);
    results.push(r);
  }
  fs.rmSync(ws.root, { recursive: true, force: true });
  return results;
}

function firstDifference(a, b) {
  const x = a.split('\n');
  const y = b.split('\n');
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    if (x[i] !== y[i]) return `    line ${i + 1}\n    - original: ${x[i] ?? '(none)'}\n    + rebuilt : ${y[i] ?? '(none)'}`;
  }
  return '';
}

console.log(`original: ${path.relative(ROOT, CLI.original)}`);
console.log(`rebuilt : ${path.relative(ROOT, CLI.rebuilt)}${online ? '   (online steps on)' : ''}\n`);

const original = execute('original');
const rebuilt = execute('rebuilt');

let failures = 0;
steps.forEach((step, i) => {
  const a = original[i];
  const b = rebuilt[i];
  const problems = [];
  for (const field of ['status', 'signal', 'stdout', 'stderr', 'extra', 'snapshot']) {
    if (a[field] !== b[field]) {
      problems.push(
        field === 'status' || field === 'signal'
          ? `    ${field}: original=${a[field]} rebuilt=${b[field]}`
          : `  ${field} differs\n${firstDifference(String(a[field]), String(b[field]))}`,
      );
    }
  }
  if (problems.length) {
    failures++;
    console.log(`FAIL  ${step.name}\n${problems.join('\n')}`);
  } else {
    console.log(`ok    ${step.name}  (exit ${a.status})`);
  }
});

console.log(`\n${steps.length - failures}/${steps.length} steps produce identical results`);

/* ----------------------------------------------------- intended differences: Corepack and the removed commands are gone */

/** runs `yarn bin` in a project whose package.json has the given "packageManager" and classifies the outcome */
function packageManagerOutcome(label, packageManager) {
  const ws = makeWorkspace(label);
  fs.writeFileSync(
    path.join(ws.app, 'package.json'),
    JSON.stringify({ name: 'pm-test', version: '1.0.0', packageManager }) + '\n',
  );
  const r = run(label, ws, ['bin']);
  fs.rmSync(ws.root, { recursive: true, force: true });
  if (r.status === 0 && !/corepack/i.test(r.stderr)) return 'runs';
  if (r.status === 1 && /corepack/i.test(r.stderr)) return 'refuses with the Corepack message';
  return `other (exit ${r.status}): ${r.stderr.split('\n')[0].slice(0, 80)}`;
}

const readDist = (rel) => fs.readFileSync(path.join(DIST, rel), 'utf8');
/** `yarn create echo` with awkward arguments: does the program get them exactly as typed? */
function createEchoOutcome(label) {
  const ws = makeWorkspace(label);
  run(label, ws, ['link'], ws.echo);
  const r = run(label, ws, ['create', 'echo', 'one', 'two words', 'x;echo INJECTED']);
  fs.rmSync(ws.root, { recursive: true, force: true });
  const lines = r.stdout.split('\n');
  if (lines.includes('INJECTED')) return 'goes through a shell: words are split again and ";" starts a command';
  if (lines.includes('["one","two words","x;echo INJECTED"]')) return 'arguments arrive exactly as typed';
  return `other (exit ${r.status}): ${r.stdout.trim().split('\n').slice(-2).join(' / ').slice(0, 90)}`;
}

/** `yarn dlx <pkg> <bin>` is new in the rebuilt build (the original does not know the command) */
function dlxOutcome(label) {
  const ws = makeWorkspace(label);
  fs.writeFileSync(path.join(ws.app, 'package.json'), JSON.stringify({ name: 'dlx-test', version: '1.0.0', private: true }) + '\n');
  const r = run(label, ws, ['dlx', `file:${ws.pkg}`, 'local-pkg-bin']);
  fs.rmSync(ws.root, { recursive: true, force: true });
  const text = `${r.stdout}\n${r.stderr}`;
  if (r.stdout.includes('local-pkg-bin ok')) return 'runs the binary of the package';
  if (/Command "dlx" not found/.test(text)) return 'unknown command';
  return `other (exit ${r.status}): ${(text.split('\n').find((l) => l.includes('error')) || '').slice(0, 80)}`;
}

/** `yarn dlx <pkg> <bin>` with a binary that does not exist: named error, not a stack trace */
function dlxMissingBinOutcome(label) {
  const ws = makeWorkspace(label);
  fs.writeFileSync(path.join(ws.app, 'package.json'), JSON.stringify({ name: 'dlx-test', version: '1.0.0', private: true }) + '\n');
  const r = run(label, ws, ['dlx', `file:${ws.pkg}`, 'definitely-not-a-bin']);
  fs.rmSync(ws.root, { recursive: true, force: true });
  const text = `${r.stdout}\n${r.stderr}`;
  if (/Binary "definitely-not-a-bin" not found/.test(text)) return 'reports the missing binary';
  if (/Command "dlx" not found/.test(text)) return 'unknown command';
  return `other (exit ${r.status}): ${(text.split('\n').find((l) => l.includes('error')) || '').slice(0, 80)}`;
}

/** removed commands: the rebuilt build answers each with its removal stub and exit 1 (the original still has the real commands, which are not run here - they would prompt or talk to a registry) */
function removedCommandsOutcome(label) {
  const ws = makeWorkspace(label);
  const outcomes = REMOVED_COMMANDS.map((command) => {
    const r = run(label, ws, [command]);
    const text = `${r.stdout}\n${r.stderr}`;
    return r.status === 1 && text.includes(`The ${command} command has been removed from this build.`)
      ? 'stub'
      : `other (exit ${r.status}): ${text.split('\n').find((l) => l.includes('removed') || l.includes('error')) || text.trim().slice(0, 60)}`;
  });
  fs.rmSync(ws.root, { recursive: true, force: true });
  return outcomes.every((o) => o === 'stub')
    ? `all ${REMOVED_COMMANDS.length} print their removal message and exit 1`
    : outcomes.join(' | ');
}

/** does `yarn --help` still offer the --otp global option? (OTP support is removed) */
function otpOptionInHelp(label) {
  const ws = makeWorkspace(label);
  const r = run(label, ws, ['--help'], undefined, true);
  fs.rmSync(ws.root, { recursive: true, force: true });
  return /--otp <otpcode>/.test(r.stdout) ? 'lists --otp' : 'does not list --otp';
}

/** which of the removed commands `yarn --help` still lists */
function removedCommandsInHelp(label) {
  const ws = makeWorkspace(label);
  const r = run(label, ws, ['--help'], undefined, true);
  fs.rmSync(ws.root, { recursive: true, force: true });
  const listed = REMOVED_COMMANDS.filter((c) => new RegExp(`^ *- ${c} *$`, 'm').test(r.stdout));
  return listed.length ? `lists: ${listed.join(', ')}` : 'lists none of them';
}

const deprecationCodes = (results) => [...new Set(results.flatMap((r) => r.deprecations))].sort();
const intended = [
  {
    name: `no DeprecationWarning is printed in any of the ${steps.length} steps`,
    expect: { rebuilt: 'none' },
    observe: () => deprecationCodes(rebuilt).join(', ') || 'none',
    info: () => `the original printed: ${deprecationCodes(original).join(', ') || 'none'} (Node ${process.versions.node})`,
  },
  ...(process.platform === 'win32'
    ? []
    : [
        {
          name: 'yarn create hands its arguments to the program without a shell',
          expect: {
            original: 'goes through a shell: words are split again and ";" starts a command',
            rebuilt: 'arguments arrive exactly as typed',
          },
          observe: createEchoOutcome,
        },
      ]),
  {
    name: '"packageManager": "yarn@3.6.0" in package.json',
    expect: { original: 'refuses with the Corepack message', rebuilt: 'runs' },
    observe: (label) => packageManagerOutcome(label, 'yarn@3.6.0'),
  },
  {
    name: '"packageManager": "pnpm@8.6.0" in package.json',
    expect: { original: 'refuses with the Corepack message', rebuilt: 'runs' },
    observe: (label) => packageManagerOutcome(label, 'pnpm@8.6.0'),
  },
  {
    name: '"packageManager": "yarn@1.22.22" in package.json (was always allowed)',
    expect: { original: 'runs', rebuilt: 'runs' },
    observe: (label) => packageManagerOutcome(label, 'yarn@1.22.22'),
  },
  {
    name: 'dist/lib/cli.js has no Corepack code or text',
    expect: { rebuilt: 'clean' },
    observe: () => (/corepack/i.test(readDist('lib/cli.js')) ? 'mentions Corepack' : 'clean'),
  },
  {
    name: 'dist/preinstall.js is not shipped',
    expect: { rebuilt: 'absent' },
    observe: () => (fs.existsSync(path.join(DIST, 'preinstall.js')) ? 'present' : 'absent'),
  },
  {
    name: 'dist/package.json has no "packageManager" pin and no preinstall hook',
    expect: { rebuilt: 'clean' },
    observe: () => {
      const manifest = JSON.parse(readDist('package.json'));
      return manifest.packageManager || (manifest.scripts && manifest.scripts.preinstall) ? 'has Corepack entries' : 'clean';
    },
  },
  {
    name: `login/logout/publish/owner/team/tag/access are removed stubs in the rebuilt build (${REMOVED_COMMANDS.join(', ')})`,
    expect: { rebuilt: `all ${REMOVED_COMMANDS.length} print their removal message and exit 1` },
    observe: removedCommandsOutcome,
  },
  {
    name: '--help no longer lists the removed commands',
    expect: { original: `lists: ${REMOVED_COMMANDS.join(', ')}`, rebuilt: 'lists none of them' },
    observe: removedCommandsInHelp,
  },
  {
    name: '--help no longer lists the removed --otp option',
    expect: { original: 'lists --otp', rebuilt: 'does not list --otp' },
    observe: otpOptionInHelp,
  },
  {
    name: 'yarn dlx <pkg> <bin> runs a binary without adding it to the project (new command)',
    expect: { original: 'unknown command', rebuilt: 'runs the binary of the package' },
    observe: dlxOutcome,
  },
  {
    name: 'yarn dlx names a binary that does not exist',
    expect: { original: 'unknown command', rebuilt: 'reports the missing binary' },
    observe: dlxMissingBinOutcome,
  },
];

console.log('\nintended differences from the original build (see README):');
let intendedFailures = 0;
for (const c of intended) {
  const got = Object.fromEntries(Object.keys(c.expect).map((label) => [label, c.observe(label)]));
  const ok = Object.keys(c.expect).every((label) => got[label] === c.expect[label]);
  const text = Object.keys(c.expect).map((label) => `${label}: ${got[label]}`).join(' | ');
  if (ok) {
    console.log(`ok    ${c.name}  ->  ${text}${c.info ? `   [${c.info()}]` : ''}`);
  } else {
    intendedFailures++;
    console.log(`FAIL  ${c.name}\n      got      ${text}\n      expected ${JSON.stringify(c.expect)}`);
  }
}
console.log(`\n${intended.length - intendedFailures}/${intended.length} intended differences behave as expected`);
process.exit(failures || intendedFailures ? 1 : 0);
