#!/usr/bin/env node
/**
 * test-platform-filter.mjs - the platform filter (features/platform-filter.js) against the ORIGINAL yarn,
 * on a fake registry, so it needs no network.
 *
 * The fixture imitates esbuild / rolldown / sharp: one package with an optional dependency per platform
 * (os, cpu, and libc for the linux ones), two of them with their own optional dependency, plus one optional
 * package without any platform field. The registry answers like npm: the packument has os and cpu but not
 * libc, the document for one version has all three. Every request is logged, so the tests can say what
 * was downloaded and what was asked.
 *
 * What must hold, for each build run on the same registry:
 *   - same yarn.lock, same exit code; the rebuilt yarn only leaves out what cannot work on this machine
 *   - original: downloads every package; rebuilt: only the ones that match this machine
 *   - falls back to the old behaviour (downloads) whenever it cannot tell
 *
 *   node scripts/test-platform-filter.mjs [--dist=dist]
 */
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startRegistry } from './fake-registry.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const distArg = process.argv.find((a) => a.startsWith('--dist='));
const CLI = {
  original: path.join(ROOT, 'vendor', 'package', 'bin', 'yarn.js'),
  rebuilt: path.join(path.resolve(ROOT, distArg ? distArg.slice('--dist='.length) : 'dist'), 'bin', 'yarn.js'),
};
for (const [label, file] of Object.entries(CLI)) {
  if (!fs.existsSync(file)) {
    console.error(`missing ${label} build: ${file}  (run npm run fetch / npm run build)`);
    process.exit(2);
  }
}

/* ------------------------------------------------------------------------ fixture */

const payload = Buffer.alloc(64 * 1024, 7); // something with weight, so a skipped download means something

const VARIANTS = {
  'linux-x64-gnu': { os: ['linux'], cpu: ['x64'], libc: ['glibc'], libs: '@fake/libs-linux-x64' },
  'linux-x64-musl': { os: ['linux'], cpu: ['x64'], libc: ['musl'] },
  'linux-arm64-gnu': { os: ['linux'], cpu: ['arm64'], libc: ['glibc'] },
  'linux-arm64-musl': { os: ['linux'], cpu: ['arm64'], libc: ['musl'] },
  'darwin-x64': { os: ['darwin'], cpu: ['x64'] },
  'darwin-arm64': { os: ['darwin'], cpu: ['arm64'], libs: '@fake/libs-darwin-arm64' },
  'win32-x64': { os: ['win32'], cpu: ['x64'] },
  'win32-arm64': { os: ['win32'], cpu: ['arm64'] },
  'not-windows': { os: ['!win32'] }, // a negated list
  'not-arm': { cpu: ['!arm64'] },
};
const LIBS = {
  '@fake/libs-linux-x64': { os: ['linux'], cpu: ['x64'] },
  '@fake/libs-darwin-arm64': { os: ['darwin'], cpu: ['arm64'] },
};

const packages = { 'fake-plain-optional': { '1.0.0': { files: { 'payload.bin': payload } } } };
const optionalDependencies = { 'fake-plain-optional': '1.0.0' };
const fieldsOf = { 'fake-plain-optional': {} };
for (const [variant, definition] of Object.entries(VARIANTS)) {
  const name = `@fake/bundler-${variant}`;
  const { libs, ...fields } = definition;
  packages[name] = { '1.0.0': { ...fields, ...(libs ? { optionalDependencies: { [libs]: '1.0.0' } } : {}), files: { 'payload.bin': payload } } };
  optionalDependencies[name] = '1.0.0';
  fieldsOf[name] = fields;
}
for (const [name, fields] of Object.entries(LIBS)) {
  packages[name] = { '1.0.0': { ...fields, files: { 'payload.bin': payload } } };
  fieldsOf[name] = fields;
}
packages['fake-bundler'] = { '1.0.0': { main: 'index.js', optionalDependencies } };
packages['fake-required-aix'] = { '1.0.0': { os: ['aix'] } };

const OPTIONAL = Object.keys(fieldsOf); // every optional package of the fixture
const ALL_TARBALLS = OPTIONAL.length + 1; // + fake-bundler itself

/* ----------------------------------------------- an independent idea of "this machine" */

function hostLibc() {
  if (process.platform !== 'linux') return null;
  // Same detection as features/platform-filter.js: the diagnostic report names the glibc
  // version on glibc builds and has none on musl builds. (The old ldd probe returned null on
  // Alpine images without a working `ldd --version`, so the expectations disagreed with the
  // filter there even though the filter itself was right.)
  try {
    const report = process.report;
    if (report && typeof report.getReport === 'function') {
      const header = report.getReport().header;
      if (header && typeof header === 'object') return header.glibcVersionRuntime ? 'glibc' : 'musl';
    }
  } catch (_) {}
  try {
    const probe = spawnSync('ldd', ['--version'], { encoding: 'utf8' });
    const text = `${probe.stdout}${probe.stderr}`;
    if (/musl/i.test(text)) return 'musl';
    if (/glibc|GNU libc/i.test(text)) return 'glibc';
  } catch (_) {}
  try {
    if (fs.readdirSync('/lib').some((name) => /^ld-musl-/.test(name))) return 'musl';
  } catch (_) {}
  return null;
}
const HOST = { os: process.platform, cpu: process.arch, libc: hostLibc() };
const allows = (list, value) => {
  if (!list) return true;
  if (list.some((entry) => entry === `!${value}`)) return false;
  const plain = list.filter((entry) => !entry.startsWith('!'));
  return plain.length === 0 || plain.includes(value);
};
const fitsOsCpu = (f) => allows(f.os, HOST.os) && allows(f.cpu, HOST.cpu);
const fitsLibc = (f) => HOST.libc == null || allows(f.libc, HOST.libc);

const fitsAll = (name) => fitsOsCpu(fieldsOf[name]) && fitsLibc(fieldsOf[name]);
const byOsCpu = OPTIONAL.filter((name) => fitsOsCpu(fieldsOf[name])); // what yarn 1 links
const byAll = OPTIONAL.filter(fitsAll); // what the filter may download (each package by its own fields)
// What ends up in node_modules: a package below a parent that was skipped is never linked,
// even when its own os/cpu/libc would fit (e.g. @fake/libs-linux-x64 is the optional child of
// the glibc-only bundler, so it is absent on musl). Downloads are not pruned that way, only links.
const reachable = (fits) => {
  const included = [];
  const visit = (deps) => {
    for (const name of Object.keys(deps)) {
      if (included.includes(name) || !fits(name)) continue;
      included.push(name);
      const manifest = packages[name] && packages[name]['1.0.0'];
      if (manifest && manifest.optionalDependencies) visit(manifest.optionalDependencies);
    }
  };
  visit(optionalDependencies);
  return included.sort();
};
const byAllLinked = reachable(fitsAll);
const withBundler = (names) => ['fake-bundler', ...names].sort();

/* --------------------------------------------------------------------------- running */

const registry = await startRegistry({ packages });
const registryNoVersion = await startRegistry({ packages, versionEndpoint: false });
const workspaces = [];

function makeWorkspace(label, reg, { dependencies = { 'fake-bundler': '1.0.0' }, rc = '', lockfile } = {}) {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), `yarn-platform-${label}-`)));
  const ws = { root, home: path.join(root, 'home'), cache: path.join(root, 'cache'), app: path.join(root, 'app'), prefix: path.join(root, 'prefix') };
  for (const dir of [ws.home, ws.cache, ws.app, path.join(ws.prefix, 'bin')]) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(ws.app, 'package.json'), JSON.stringify({ name: 'platform-test', version: '1.0.0', license: 'MIT', dependencies }) + '\n');
  fs.writeFileSync(path.join(ws.app, '.yarnrc'), `registry "${reg.url}"\n${rc}`);
  if (lockfile) fs.writeFileSync(path.join(ws.app, 'yarn.lock'), lockfile);
  workspaces.push(root);
  return ws;
}

function envFor(ws) {
  const env = { ...process.env };
  for (const key of Object.keys(env)) if (/^(npm_|yarn_)/i.test(key)) delete env[key];
  delete env.COREPACK_ROOT;
  return Object.assign(env, { HOME: ws.home, USERPROFILE: ws.home, XDG_CONFIG_HOME: path.join(ws.home, '.config'), YARN_CACHE_FOLDER: ws.cache, YARN_IGNORE_PATH: '1', FAKEROOTKEY: '1', PREFIX: ws.prefix, NO_COLOR: '1', FORCE_COLOR: '0', CI: '1' });
}

/** the server lives in this process, so the child must be asynchronous or nothing would answer it */
function runYarn(label, ws, args, reg = registry) {
  reg.requests.length = 0;
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [CLI[label], ...args], { cwd: ws.app, env: envFor(ws) });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => (stdout += chunk));
    child.stderr.on('data', (chunk) => (stderr += chunk));
    const timer = setTimeout(() => child.kill('SIGKILL'), 120000);
    child.on('close', (status) => {
      clearTimeout(timer);
      const requests = [...reg.requests];
      resolve({
        status,
        stdout,
        stderr,
        requests,
        tarballs: requests.filter((r) => r.kind === 'tarball').map((r) => r.name).sort(),
        versionDocs: requests.filter((r) => r.kind === 'version').map((r) => r.name).sort(),
      });
    });
  });
}

const read = (file) => (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null);
/** first file with this name below dir (the platform cache moved from the yarn cache to the global folder) */
function findFile(dir, name) {
  if (!fs.existsSync(dir)) return null;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const found = findFile(full, name);
      if (found) return found;
    } else if (entry.name === name) {
      return full;
    }
  }
  return null;
}
function installed(ws) {
  const modules = path.join(ws.app, 'node_modules');
  if (!fs.existsSync(modules)) return [];
  const names = [];
  for (const entry of fs.readdirSync(modules)) {
    if (entry.startsWith('.')) continue;
    if (entry.startsWith('@')) for (const inner of fs.readdirSync(path.join(modules, entry))) names.push(`${entry}/${inner}`);
    else names.push(entry);
  }
  return names.sort();
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const show = (list) => (list.length > 8 ? `${list.length} packages` : `[${list.map((n) => n.replace('@fake/', '')).join(', ')}]`);

/* ------------------------------------------------------------------------ scenarios */

const report = [];
let failures = 0;
async function scenario(name, body) {
  const checks = [];
  const check = (label, condition, detail = '') => checks.push({ label, ok: Boolean(condition), detail });
  try {
    await body(check);
  } catch (error) {
    check('scenario ran to the end', false, error.stack || String(error));
  }
  const bad = checks.filter((c) => !c.ok);
  failures += bad.length ? 1 : 0;
  console.log(`${bad.length ? 'FAIL' : 'ok  '}  ${name}`);
  for (const c of checks) if (!c.ok || process.env.VERBOSE) console.log(`      ${c.ok ? 'ok  ' : 'FAIL'} ${c.label}${c.detail ? `\n           ${c.detail}` : ''}`);
  report.push({ name, bad: bad.length });
}

console.log(`this machine: ${HOST.os} ${HOST.cpu}${HOST.libc ? ' ' + HOST.libc : ''}   (${OPTIONAL.length} optional packages in the fixture, ${byAllLinked.length} of them fit)\n`);

let lockfile; // produced by the first scenario, used by the others

await scenario('fresh install, no lockfile', async (check) => {
  const results = {};
  for (const label of ['original', 'rebuilt']) {
    const ws = makeWorkspace(label, registry);
    const run = await runYarn(label, ws, ['install']);
    results[label] = { ...run, tree: installed(ws), lock: read(path.join(ws.app, 'yarn.lock')), ws };
  }
  const { original, rebuilt } = results;
  lockfile = original.lock;
  check('both exit 0', original.status === 0 && rebuilt.status === 0, `original ${original.status}, rebuilt ${rebuilt.status}\n${rebuilt.stderr.slice(-400)}`);
  check('same yarn.lock', original.lock === rebuilt.lock);
  check(`original downloads all ${ALL_TARBALLS} packages`, original.tarballs.length === ALL_TARBALLS, `got ${original.tarballs.length}`);
  check(`rebuilt downloads only what fits (${withBundler(byAllLinked).length})`, same(rebuilt.tarballs, withBundler(byAllLinked)), `got ${show(rebuilt.tarballs)}, expected ${show(withBundler(byAllLinked))}`);
  check('original links what fits os and cpu', same(original.tree, withBundler(byOsCpu)), `got ${show(original.tree)}`);
  check('rebuilt links what fits os, cpu and libc', same(rebuilt.tree, withBundler(byAllLinked)), `got ${show(rebuilt.tree)}, expected ${show(withBundler(byAllLinked))}`);
  const skipped = OPTIONAL.length - byAllLinked.length;
  check(`rebuilt says what it skipped (${skipped})`, skipped === 0 ? !/Skipped downloading/.test(rebuilt.stdout) : new RegExp(`Skipped downloading ${skipped} optional package`).test(rebuilt.stdout), rebuilt.stdout.split('\n').filter((l) => /Skipped/.test(l)).join(' | '));
  check('original says nothing about it', !/Skipped downloading/.test(original.stdout));
  // The packument already says os and cpu, so the registry is only asked about what the packument cannot tell:
  // packages with no os/cpu at all, and (on linux) packages that fit os/cpu, because only the per-version
  // document has libc. Everything that does not fit os/cpu is decided without a question.
  const askedExpected = OPTIONAL.filter((name) => {
    const f = fieldsOf[name];
    if (!f.os && !f.cpu) return true;
    return HOST.libc != null && Array.isArray(f.os) && fitsOsCpu(f);
  }).sort();
  check(`asks the registry only what the packument cannot tell (${askedExpected.length})`, same(rebuilt.versionDocs, askedExpected), `asked ${show(rebuilt.versionDocs)}, expected ${show(askedExpected)}`);
  for (const label of ['original', 'rebuilt']) {
    const again = await runYarn(label, results[label].ws, ['install']);
    check(`${label}: installing again is a no-op ("Already up-to-date")`, again.status === 0 && /Already up-to-date/.test(again.stdout) && again.tarballs.length === 0, again.stdout.split('\n').slice(-3).join(' | '));
    const integrity = await runYarn(label, results[label].ws, ['check', '--integrity']);
    check(`${label}: yarn check --integrity passes`, integrity.status === 0, integrity.stderr.slice(-200));
  }
  const cacheFile = findFile(results.rebuilt.ws.home, '.platform-info.json');
  const cacheEntries = cacheFile && read(cacheFile);
  check('platform cache written outside the yarn cache (in the global folder)', Boolean(cacheEntries) && Object.keys(JSON.parse(cacheEntries).entries).length > 0, cacheFile || 'not found');
  check('nothing platform-related is left inside the yarn cache', findFile(results.rebuilt.ws.cache, '.platform-info.json') === null);
});

await scenario('lockfile, cold cache (the lockfile has no os/cpu)', async (check) => {
  const results = {};
  for (const label of ['original', 'rebuilt']) {
    const ws = makeWorkspace(label, registry, { lockfile });
    const run = await runYarn(label, ws, ['install', '--frozen-lockfile']);
    results[label] = { ...run, tree: installed(ws), lock: read(path.join(ws.app, 'yarn.lock')), ws };
  }
  const { original, rebuilt } = results;
  check('both exit 0', original.status === 0 && rebuilt.status === 0, `${original.status} / ${rebuilt.status}\n${rebuilt.stderr.slice(-400)}`);
  check('yarn.lock untouched by both', original.lock === lockfile && rebuilt.lock === lockfile);
  check(`original downloads all ${ALL_TARBALLS}`, original.tarballs.length === ALL_TARBALLS);
  check('rebuilt downloads only what fits', same(rebuilt.tarballs, withBundler(byAllLinked)), `got ${show(rebuilt.tarballs)}`);
  check(`rebuilt asks one small document per optional package (${OPTIONAL.length})`, same(rebuilt.versionDocs, [...OPTIONAL].sort()), `got ${rebuilt.versionDocs.length}`);
  check('rebuilt links what fits os, cpu and libc', same(rebuilt.tree, withBundler(byAllLinked)), `got ${show(rebuilt.tree)}, expected ${show(withBundler(byAllLinked))}`);
});

await scenario('same cache, node_modules removed: nothing to ask, nothing to download', async (check) => {
  const ws = makeWorkspace('rebuilt', registry, { lockfile });
  const first = await runYarn('rebuilt', ws, ['install', '--frozen-lockfile']);
  fs.rmSync(path.join(ws.app, 'node_modules'), { recursive: true, force: true });
  const second = await runYarn('rebuilt', ws, ['install', '--frozen-lockfile']);
  check('both runs exit 0', first.status === 0 && second.status === 0, `${first.status} / ${second.status}`);
  check('second run: no downloads', second.tarballs.length === 0, `${second.tarballs.length}`);
  check('second run: no per-version documents (the platform info is cached)', second.versionDocs.length === 0, `${second.versionDocs.length}`);
  check('second run: same node_modules', same(installed(ws), withBundler(byAllLinked)), show(installed(ws)));
  const cacheList = await runYarn('rebuilt', ws, ['cache', 'list']);
  check('yarn cache list is fine with the cache file in the folder', cacheList.status === 0, cacheList.stderr.slice(-200));
});

await scenario('platform info survives yarn cache clean (the cache lives in the global folder)', async (check) => {
  const ws = makeWorkspace('rebuilt', registry, { lockfile });
  const first = await runYarn('rebuilt', ws, ['install', '--frozen-lockfile']);
  const before = findFile(ws.home, '.platform-info.json');
  const cleaned = await runYarn('rebuilt', ws, ['cache', 'clean']);
  const after = findFile(ws.home, '.platform-info.json');
  fs.rmSync(path.join(ws.app, 'node_modules'), { recursive: true, force: true }); // otherwise there is nothing to reinstall
  const second = await runYarn('rebuilt', ws, ['install', '--frozen-lockfile']);
  check('first run exit 0', first.status === 0, first.stderr.slice(-200));
  check('the platform info is stored in the global folder ($HOME)', Boolean(before), before || 'not found');
  check('yarn cache clean exit 0', cleaned.status === 0, cleaned.stderr.slice(-200));
  check('the platform info is still there after cache clean', Boolean(after) && read(after) === read(before));
  check('the install after cache clean asks no per-version documents', second.versionDocs.length === 0, `${second.versionDocs.length}`);
  check('but the tarballs are downloaded again (the yarn cache was cleaned)', second.tarballs.length === withBundler(byAllLinked).length, `${second.tarballs.length}`);
});

await scenario('--ignore-platform turns the filter off', async (check) => {
  const results = {};
  for (const label of ['original', 'rebuilt']) {
    const ws = makeWorkspace(label, registry, { lockfile });
    const run = await runYarn(label, ws, ['install', '--frozen-lockfile', '--ignore-platform']);
    results[label] = { ...run, tree: installed(ws) };
  }
  check('both exit 0', results.original.status === 0 && results.rebuilt.status === 0);
  check('rebuilt downloads everything, like the original', results.rebuilt.tarballs.length === ALL_TARBALLS && results.original.tarballs.length === ALL_TARBALLS);
  check('no per-version documents asked', results.rebuilt.versionDocs.length === 0);
  check('same node_modules', same(results.original.tree, results.rebuilt.tree), `${show(results.original.tree)} vs ${show(results.rebuilt.tree)}`);
});

await scenario('`platform-filter false` in .yarnrc turns it off (stock behaviour)', async (check) => {
  const original = await (async () => {
    const ws = makeWorkspace('original', registry, { lockfile });
    return { ...(await runYarn('original', ws, ['install', '--frozen-lockfile'])), tree: installed(ws) };
  })();
  const ws = makeWorkspace('rebuilt', registry, { lockfile, rc: 'platform-filter false\n' });
  const rebuilt = { ...(await runYarn('rebuilt', ws, ['install', '--frozen-lockfile'])), tree: installed(ws) };
  check('exit 0', rebuilt.status === 0, rebuilt.stderr.slice(-300));
  check('downloads everything', rebuilt.tarballs.length === ALL_TARBALLS, `${rebuilt.tarballs.length}`);
  check('links exactly what yarn 1 links, libc included', same(rebuilt.tree, original.tree), `${show(rebuilt.tree)} vs ${show(original.tree)}`);
});

await scenario('YARN_PLATFORM_FILTER=false in the environment turns it off', async (check) => {
  const ws = makeWorkspace('rebuilt', registry, { lockfile });
  const env = envFor(ws);
  env.YARN_PLATFORM_FILTER = 'false';
  registry.requests.length = 0;
  const run = await new Promise((resolve) => {
    const child = spawn(process.execPath, [CLI.rebuilt, 'install', '--frozen-lockfile'], { cwd: ws.app, env });
    let err = '';
    child.stderr.on('data', (c) => (err += c));
    child.on('close', (status) => resolve({ status, err, tarballs: registry.requests.filter((r) => r.kind === 'tarball').length }));
  });
  check('exit 0', run.status === 0, run.err.slice(-300));
  check('downloads everything', run.tarballs === ALL_TARBALLS, `${run.tarballs}`);
});

await scenario('a yarn-offline-mirror means "download everything" (the mirror must hold all platforms)', async (check) => {
  const results = {};
  for (const label of ['original', 'rebuilt']) {
    const mirror = path.join(os.tmpdir(), `yarn-mirror-${label}-${process.pid}`);
    fs.rmSync(mirror, { recursive: true, force: true });
    const ws = makeWorkspace(label, registry, { lockfile, rc: `yarn-offline-mirror "${mirror}"\n` });
    const run = await runYarn(label, ws, ['install', '--frozen-lockfile']);
    results[label] = { ...run, mirror: fs.existsSync(mirror) ? fs.readdirSync(mirror).filter((f) => f.endsWith('.tgz')).length : 0 };
    workspaces.push(mirror);
  }
  check('both exit 0', results.original.status === 0 && results.rebuilt.status === 0, results.rebuilt.stderr.slice(-300));
  check('rebuilt downloads everything', results.rebuilt.tarballs.length === ALL_TARBALLS, `${results.rebuilt.tarballs.length}`);
  check(`the mirror holds all ${ALL_TARBALLS} tarballs, as with the original`, results.rebuilt.mirror === ALL_TARBALLS && results.original.mirror === ALL_TARBALLS, `${results.rebuilt.mirror} / ${results.original.mirror}`);
});

await scenario('a registry without the per-version endpoint: falls back to downloading, installs correctly', async (check) => {
  const results = {};
  let lock;
  for (const label of ['original', 'rebuilt']) {
    // each build resolves on its own against this registry, so the lockfile points at it
    const fresh = makeWorkspace(label, registryNoVersion);
    const freshRun = await runYarn(label, fresh, ['install'], registryNoVersion);
    if (label === 'original') lock = read(path.join(fresh.app, 'yarn.lock'));
    results[`${label}Fresh`] = { ...freshRun, tree: installed(fresh), lock: read(path.join(fresh.app, 'yarn.lock')) };
    const cold = makeWorkspace(label, registryNoVersion, { lockfile: lock });
    const coldRun = await runYarn(label, cold, ['install', '--frozen-lockfile'], registryNoVersion);
    results[`${label}Cold`] = { ...coldRun, tree: installed(cold) };
  }
  const { rebuiltFresh, rebuiltCold, originalCold } = results;
  check('fresh and cold runs exit 0', rebuiltFresh.status === 0 && rebuiltCold.status === 0, `${rebuiltFresh.status} / ${rebuiltCold.status}\n${rebuiltCold.stderr.slice(-300)}`);
  check('cold: every question got a 404, so everything is downloaded as before', rebuiltCold.tarballs.length === ALL_TARBALLS && rebuiltCold.versionDocs.length === OPTIONAL.length, `${rebuiltCold.tarballs.length} tarballs, ${rebuiltCold.versionDocs.length} questions`);
  check('cold: node_modules is still right, libc included (the compatibility check takes over)', same(rebuiltCold.tree, withBundler(byAllLinked)), `got ${show(rebuiltCold.tree)}`);
  check('cold: original links what fits os and cpu', same(originalCold.tree, withBundler(byOsCpu)));
  check('fresh: os/cpu from the packument still avoid every download that does not fit os/cpu', same(rebuiltFresh.tarballs, withBundler(byOsCpu)), `got ${show(rebuiltFresh.tarballs)}`);
  check('fresh: same yarn.lock as the original', rebuiltFresh.lock === results.originalFresh.lock);
  check('fresh: node_modules is right', same(rebuiltFresh.tree, withBundler(byAllLinked)), `got ${show(rebuiltFresh.tree)}`);
});

await scenario('a required package that does not fit is still an error, the same one', async (check) => {
  const results = {};
  for (const label of ['original', 'rebuilt']) {
    const ws = makeWorkspace(label, registry, { dependencies: { 'fake-required-aix': '1.0.0' } });
    results[label] = await runYarn(label, ws, ['install']);
  }
  check('both fail', results.original.status !== 0 && results.rebuilt.status !== 0, `${results.original.status} / ${results.rebuilt.status}`);
  const message = (r) => (r.stderr.match(/^error .*$/gm) || []).join('\n');
  check('same error', message(results.original) === message(results.rebuilt) && /incompatible/.test(message(results.rebuilt)), message(results.rebuilt).slice(0, 200));
  check('rebuilt did not hide anything: it downloads the required package like the original', results.rebuilt.tarballs.length === results.original.tarballs.length);
});

await scenario('unit: matching rules of the filter', async (check) => {
  const filter = require('../features/platform-filter.js');
  const linuxX64Glibc = { os: 'linux', cpu: 'x64', libc: 'glibc' };
  const mac = { os: 'darwin', cpu: 'arm64', libc: null };
  const m = (fields, platform) => filter.firstMismatch(fields, platform);
  check('nothing listed matches anything', m({}, linuxX64Glibc) === null);
  check('os list', m({ os: ['linux'] }, linuxX64Glibc) === null && m({ os: ['darwin'] }, linuxX64Glibc) === 'os');
  check('cpu list', m({ cpu: ['arm64'] }, linuxX64Glibc) === 'cpu');
  check('libc list', m({ libc: ['musl'] }, linuxX64Glibc) === 'libc' && m({ libc: ['glibc'] }, linuxX64Glibc) === null);
  check('negated list', m({ os: ['!win32'] }, linuxX64Glibc) === null && m({ os: ['!linux'] }, linuxX64Glibc) === 'os');
  check('mixed list: a plain entry decides', m({ os: ['linux', '!win32'] }, linuxX64Glibc) === null);
  check('libc is ignored where there is none (not linux)', m({ os: ['darwin'], libc: ['musl'] }, mac) === null);
  check('negated libc', m({ libc: ['!musl'] }, linuxX64Glibc) === null && m({ libc: ['!glibc'] }, linuxX64Glibc) === 'libc');
  check('a libc name npm does not define is not guessed at', m({ libc: ['gnu'] }, linuxX64Glibc) === null && m({ libc: ['glibc', 'uclibc'] }, { ...linuxX64Glibc, libc: 'musl' }) === null);
  check('an empty list or a string is no restriction (like yarn)', m({ os: [] }, linuxX64Glibc) === null && m({ os: 'darwin' }, linuxX64Glibc) === null);
  check('first mismatch is reported in the order os, cpu, libc', m({ os: ['win32'], cpu: ['arm64'], libc: ['musl'] }, linuxX64Glibc) === 'os');
  const platform = filter.currentPlatform();
  check('detects this machine', platform.os === process.platform && platform.cpu === process.arch && (HOST.libc == null || platform.libc === HOST.libc), `${platform.os} ${platform.cpu} ${platform.libc} vs ${HOST.os} ${HOST.cpu} ${HOST.libc}`);
  const config = { ignorePlatform: false, getOption: () => undefined };
  check('libcIncompatible: the other libc', HOST.libc == null || filter.libcIncompatible([HOST.libc === 'glibc' ? 'musl' : 'glibc'], config) === true);
  check('libcIncompatible: this libc', filter.libcIncompatible(HOST.libc ? [HOST.libc] : ['glibc'], config) === false);
  check('libcIncompatible: an unknown libc name is left alone', filter.libcIncompatible(['gnu'], config) === false);
  check('libcIncompatible: off with --ignore-platform', filter.libcIncompatible(['nonexistent'], { ...config, ignorePlatform: true }) === false);
  check('libcIncompatible: off with platform-filter false', filter.libcIncompatible(['nonexistent'], { ...config, getOption: () => 'false' }) === false);

  // a package below a skipped parent is not downloaded - but only when EVERY parent is skipped
  const manifest = (name, fields, dependencies = []) => ({
    name,
    version: '1.0.0',
    ...fields,
    _reference: {
      name,
      version: '1.0.0',
      optional: true,
      remote: { type: 'tarball', registry: 'npm', integrity: 'sha512-x', resolved: `https://reg.example/${name}.tgz` },
      patterns: [`${name}@1.0.0`],
      dependencies,
    },
  });
  const selectConfig = {
    cacheFolder: path.join(os.tmpdir(), `yarn-platform-unit-${process.pid}`),
    reporter: { info() {}, verbose() {} },
    offline: true,
    ignorePlatform: false,
    networkConcurrency: 1,
    getOption: () => undefined,
    getOfflineMirrorPath: () => null,
  };
  const names = (list) => list.map((m) => m.name).sort();
  const wrongOs = manifest('parent-aix', { os: ['aix'] }, ['child@1.0.0']);
  const child = manifest('child');
  const selected = await filter.selectManifestsToFetch([wrongOs, child], selectConfig);
  check('a child of a skipped parent is skipped too', same(names(selected), []), names(selected).join(', '));
  const sharedChild = manifest('shared');
  const keptParent = manifest('parent-anywhere', {}, ['shared@1.0.0']);
  const skippedParent = manifest('parent-aix2', { os: ['aix'] }, ['shared@1.0.0']);
  const selectedShared = await filter.selectManifestsToFetch([keptParent, skippedParent, sharedChild], selectConfig);
  check('a child shared with a kept parent is kept', names(selectedShared).includes('shared'), names(selectedShared).join(', '));

  // ... and it is not even asked about: only what is still reachable after the first round is
  let asked = 0;
  const askConfig = {
    ...selectConfig,
    offline: false,
    registries: { npm: { request: async () => { asked++; return null; } } },
    isValidModuleDest: async () => false,
    generateModuleCachePath: () => '',
  };
  await filter.selectManifestsToFetch([manifest('parent-aix3', { os: ['aix'] }, ['orphan@1.0.0']), manifest('orphan')], askConfig);
  check('a child of a skipped parent is not asked about either', asked === 0, `${asked} request(s)`);
  const requiredParent = manifest('parent-required', {}, ['kept-child@1.0.0']);
  requiredParent._reference.optional = false; // a required parent is never a candidate (and never asked about)
  await filter.selectManifestsToFetch([requiredParent, manifest('kept-child')], askConfig);
  check('a child of a kept parent is still asked about (nothing known about it)', asked === 1, `${asked} request(s)`);
});

/* ---------------------------------------------------------------------------- end */

await registry.close();
await registryNoVersion.close();
for (const dir of workspaces) fs.rmSync(dir, { recursive: true, force: true });

console.log(`\n${report.length - failures}/${report.length} scenarios pass`);
process.exit(failures ? 1 : 0);
