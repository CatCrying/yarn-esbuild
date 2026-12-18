#!/usr/bin/env node
/**
 * build.mjs - bundle src/entry.js with esbuild and assemble a runnable copy of the
 * yarn package in dist/ (same layout as the npm tarball).
 *
 *   node build.mjs               readable build
 *   node build.mjs --minify      minify whitespace + syntax, identifiers untouched (safe)
 *   node build.mjs --mangle      --minify plus identifier mangling (smallest; see README for the caveat)
 *   node build.mjs --sourcemap   also write dist/lib/cli.js.map
 *   node build.mjs --outdir=dir  write somewhere other than dist/
 */
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(ROOT, 'src');
const STATIC = path.join(ROOT, 'static');

const flags = new Set(process.argv.slice(2));
const mangle = flags.has('--mangle');
const minify = flags.has('--minify') || mangle;
const sourcemap = flags.has('--sourcemap');
const outdirArg = process.argv.find((a) => a.startsWith('--outdir='));
const DIST = path.resolve(ROOT, outdirArg ? outdirArg.slice('--outdir='.length) : 'dist');

// DIST is deleted recursively below, so refuse anything that could eat the project (or more):
// the project root itself, the filesystem root, or any ancestor of the project root
// (e.g. `--outdir=.`, `--outdir=/`, `--outdir=..`). A sibling output dir is still fine.
if (DIST === ROOT || path.parse(DIST).root === DIST || ROOT.startsWith(DIST + path.sep)) {
  console.error(`refusing to use "${DIST}" as the output directory: it is the project root or one of its ancestors, and would be deleted.`);
  process.exit(1);
}

/** Oldest Node.js whose syntax esbuild may emit. Raise/lower it here. */
const NODE_TARGET = 'node12';

if (!fs.existsSync(path.join(SRC, 'entry.js')) || !fs.existsSync(STATIC)) {
  console.error('src/ or static/ is missing - run `npm run fetch && npm run extract` first.');
  process.exit(1);
}

// dist/ = static files (bin/, lib/v8-compile-cache.js, package.json, LICENSE, ...) + the new lib/cli.js
fs.rmSync(DIST, { recursive: true, force: true });
fs.cpSync(STATIC, DIST, { recursive: true });

const result = await build({
  entryPoints: [path.join(SRC, 'entry.js')],
  outfile: path.join(DIST, 'lib', 'cli.js'),
  bundle: true,
  platform: 'node', // node builtins stay external
  format: 'cjs',
  target: NODE_TARGET,
  charset: 'utf8',
  banner: { js: '#!/usr/bin/env node' },
  legalComments: 'eof',
  ...(minify ? { minifyWhitespace: true, minifySyntax: true, minifyIdentifiers: mangle } : {}),
  // esbuild renames shadowed symbols (class Foo -> Foo2); keepNames restores Function.name so the
  // names that yarn (and its stack traces) see are the original ones
  keepNames: true,
  sourcemap,
  metafile: true,
  logLevel: 'info',
  // module 457 (a third-party helper inside yarn) contains `!strings instanceof Array`, a latent
  // bug that is part of the code yarn ships. Behaviour is kept identical, so do not nag about it.
  logOverride: { 'suspicious-boolean-not': 'silent' },
});

// executable bits
for (const rel of ['bin/yarn', 'bin/yarnpkg', 'bin/yarn.js', 'lib/cli.js']) {
  fs.chmodSync(path.join(DIST, rel), 0o755);
}

// manifest: the bundle now targets NODE_TARGET, so say so ...
const manifestPath = path.join(DIST, 'package.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
manifest.engines = { node: `>=${NODE_TARGET.replace('node', '')}` };
// ... and leave out the Corepack bits: the "packageManager" pin, and the preinstall hook whose only job
// was to delete Corepack's "yarn" symlink before `npm install -g` (preinstall.js is not copied either)
delete manifest.packageManager;
if (manifest.scripts) {
  delete manifest.scripts.preinstall;
  if (Object.keys(manifest.scripts).length === 0) delete manifest.scripts;
}
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');

// dist/README.md would otherwise be yarn's upstream marketing page, which still advertises
// commands this build removes. Ship a short note about this build instead.
fs.writeFileSync(
  path.join(DIST, 'README.md'),
  `# yarn 1.22.22 - local rebuild (esbuild)

This package is a locally rebuilt copy of Yarn Classic 1.22.22 (BSD-2-Clause, see LICENSE),
bundled with esbuild from the npm tarball. It is not an official Yarn release.

Changes from the official package:
- added command: \`yarn dlx <package[@version]> [binary] [...args]\` runs a package binary
  without adding it to the project (uses the global folder as its cache)
- removed commands: access, login, logout, owner, publish, tag, team (they print a removal
  message and exit 1), and OTP support including the --otp option
- Corepack support is removed (no packageManager check, no preinstall hook)
- optional dependencies built for another platform (os/cpu/libc) are not downloaded
- url.parse() goes through a shim, so Node does not print its DEP0169 deprecation warning

\`yarn --version\` still prints 1.22.22: the version comes from the inlined upstream manifest.
To install this next to a real yarn, rename the package (and/or its version) in package.json.
`,
);

// Audit the bundle we just wrote: the removed commands (see REMOVED_COMMANDS in
// scripts/extract.mjs) must be gone - their distinctive strings must not appear, and each
// "has been removed" stub must be present. This fails the build here, at the source, rather
// than only turning up later in smoke-test.mjs.
const bundleText = fs.readFileSync(path.join(DIST, 'lib', 'cli.js'), 'utf8');
const REMOVED_MARKERS = [
  'Stores registry username and email.', // login setFlags (module 97)
  'Clears registry username and email.', // logout setFlags (module 491)
  'Publishes a package to the npm registry.', // publish setFlags (module 496)
  'org.couchdb.user:', // login getToken's user object (module 97)
  'ls-collaborators', // access subcommand examples (module 480)
  'OneTimePasswordError', // OTP error class (module 6), challenge (315), prompt (84)
  'npm-otp', // OTP request header (module 84)
  '--otp <otpcode>', // the removed global option (module 504)
  'npm one-time password', // OTP language strings (module 523)
  'Incorrect one-time password',
  'Two factor authentication enabled',
];
const foundMarkers = REMOVED_MARKERS.filter((marker) => bundleText.includes(marker));
const missingStubs = ['access', 'login', 'logout', 'owner', 'publish', 'tag', 'team'].filter(
  (name) => !bundleText.includes(`The ${name} command has been removed from this build.`),
);
if (foundMarkers.length || missingStubs.length) {
  if (foundMarkers.length) console.error(`removed-command code is still in the bundle: ${foundMarkers.join(', ')}`);
  if (missingStubs.length) console.error(`removal stubs are missing from the bundle for: ${missingStubs.join(', ')}`);
  process.exit(1);
}

const kb = (file) => `${(fs.statSync(file).size / 1024).toFixed(0)} KB`;
const original = path.join(ROOT, 'vendor', 'package', 'lib', 'cli.js');
console.log('');
console.log(`inputs bundled : ${Object.keys(result.metafile.inputs).length}`);
console.log(`${path.relative(ROOT, path.join(DIST, 'lib', 'cli.js'))}: ${kb(path.join(DIST, 'lib', 'cli.js'))}${mangle ? ' (minified + mangled)' : minify ? ' (minified)' : ''}`);
if (fs.existsSync(original)) console.log(`original cli.js: ${kb(original)}`);
