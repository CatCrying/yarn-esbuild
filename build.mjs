#!/usr/bin/env node
/**
 * build.mjs - bundle src/entry.js and assemble a runnable copy of the yarn
 * package in dist/ (same layout as the npm tarball).
 *
 * The bundler is Rolldown (native CommonJS/JSON resolution, no plugins needed
 * for these CommonJS sources); --minify/--mangle post-process with terser (mangle keeps function names,
 * like the keepNames behaviour the old esbuild build relied on).
 *
 *   node build.mjs               readable build
 *   node build.mjs --minify      terser minify without mangling (safe)
 *   node build.mjs --mangle      terser minify + identifier mangling (smallest)
 *   node build.mjs --sourcemap   also write dist/lib/cli.js.map
 *   node build.mjs --outdir=dir  write somewhere other than dist/
 */
import fs from 'node:fs';
import path from 'node:path';
import { builtinModules } from 'node:module';
import { fileURLToPath } from 'node:url';
import { rolldown } from 'rolldown';
import { minify as terserMinify } from 'terser';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(ROOT, 'src');
const STATIC = path.join(ROOT, 'static');

const flags = new Set(process.argv.slice(2));
const mangle = flags.has('--mangle');
const minify = flags.has('--minify') || mangle;
const sourcemap = flags.has('--sourcemap');
const outdirArg = process.argv.find((a) => a.startsWith('--outdir='));
const DIST = path.resolve(ROOT, outdirArg ? outdirArg.slice('--outdir='.length) : 'dist');
// Fail loudly if an old invocation still asks for the removed bundlers.
const bundlerArg = process.argv.find((a) => a.startsWith('--bundler='));
if (bundlerArg) {
  console.error(`unknown bundler "${bundlerArg.slice('--bundler='.length)}": this build only uses Rolldown`);
  process.exit(1);
}

// DIST is deleted recursively below, so refuse anything that could eat the project (or more):
// the project root itself, the filesystem root, or any ancestor of the project root
// (e.g. `--outdir=.`, `--outdir=/`, `--outdir=..`). A sibling output dir is still fine.
if (DIST === ROOT || path.parse(DIST).root === DIST || ROOT.startsWith(DIST + path.sep)) {
  console.error(`refusing to use "${DIST}" as the output directory: it is the project root or one of its ancestors, and would be deleted.`);
  process.exit(1);
}

/** Node floor recorded in dist/package.json engines (the bundler preserves the sources' syntax level; raise/lower here). */
const NODE_TARGET = 'node12';

if (!fs.existsSync(path.join(SRC, 'entry.js')) || !fs.existsSync(STATIC)) {
  console.error('src/ or static/ is missing - run `npm run fetch && npm run extract` first.');
  process.exit(1);
}

// dist/ = static files (bin/, lib/v8-compile-cache.js, package.json, LICENSE, ...) + the new lib/cli.js
fs.rmSync(DIST, { recursive: true, force: true });
fs.cpSync(STATIC, DIST, { recursive: true });

const bundle = await rolldown({
  input: path.join(SRC, 'entry.js'),
  external: (id) => builtinModules.includes(id.replace(/^node:/, '')),
  onwarn(warning, warn) {
    if (warning.code === 'CIRCULAR_DEPENDENCY') return;
    warn(warning);
  },
  logLevel: 'silent',
});
const writeResult = await bundle.write({
  file: path.join(DIST, 'lib', 'cli.js'),
  format: 'cjs',
  banner: '#!/usr/bin/env node',
  sourcemap,
  exports: 'named',
});
if (minify) {
  const outfile = path.join(DIST, 'lib', 'cli.js');
  const terserResult = await terserMinify(fs.readFileSync(outfile, 'utf8'), {
    compress: {},
    keep_fnames: true,
    mangle: mangle ? { keep_fnames: true } : false,
    format: { comments: /@license|@preserve|@copyright/i },
    sourceMap: sourcemap
      ? { content: fs.readFileSync(`${outfile}.map`, 'utf8'), url: `${path.basename(outfile)}.map` }
      : false,
  });
  if (terserResult.error) throw terserResult.error;
  fs.writeFileSync(outfile, terserResult.code);
  if (sourcemap && terserResult.map) fs.writeFileSync(`${outfile}.map`, terserResult.map);
}
const inputsBundled = Object.keys(writeResult.output[0].modules ?? {}).length;
const bundlerLabel = mangle ? 'rolldown + terser (minified + mangled)' : minify ? 'rolldown + terser (minified)' : 'rolldown';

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
  `# yarn 1.22.22 - local rebuild (rolldown)

This package is a locally rebuilt copy of Yarn Classic 1.22.22 (BSD-2-Clause, see LICENSE),
bundled from the extracted sources with ${bundlerLabel}. It is not an official Yarn release.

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
// Rolldown keeps source comments in readable builds, and the extracted sources carry
// `/* [removed by scripts/extract.mjs: ...] */` notes naming the markers - scrub those
// notes first so the audit checks code, not comments.
const bundleText = fs
  .readFileSync(path.join(DIST, 'lib', 'cli.js'), 'utf8')
  .replace(/\/\* \[removed by scripts\/extract\.mjs:[^*]*\*\//g, '');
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
console.log(`inputs bundled : ${inputsBundled}`);
console.log(`${path.relative(ROOT, path.join(DIST, 'lib', 'cli.js'))}: ${kb(path.join(DIST, 'lib', 'cli.js'))} (${bundlerLabel})`);
if (fs.existsSync(original)) console.log(`original cli.js: ${kb(original)}`);
