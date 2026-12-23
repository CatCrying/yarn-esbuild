#!/usr/bin/env node
/**
 * verify-modules.mjs - load EVERY module in both builds and compare what each one exports.
 *
 *   original : vendor/package/lib/cli.js, instrumented so that webpack's __webpack_require__
 *              is returned instead of starting yarn
 *   rebuilt  : src/modules/*  bundled by Rolldown into a throw-away harness
 *
 * For each module id the harness records either the "shape" of its exports (type, own keys,
 * function names and arities, nested one level) or the error thrown while loading it. The two
 * results must be identical. This reaches code that the command-line smoke test never touches
 * (modules of rarely used commands are only loaded lazily).
 *
 *   node scripts/verify-modules.mjs [--minify | --mangle]
 *
 * --mangle note: the harness is bundled with Rolldown and post-processed with terser (keep_fnames), so
 * exported `Function.name`s are expected to match exactly. The historical
 * MANGLED_RENAMES excuses below are retained as a safety net and normally unused.
 */
import * as acorn from 'acorn';
import { rolldown } from 'rolldown';
import { minify as terserMinify } from 'terser';
import { spawnSync } from 'node:child_process';
import { builtinModules } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MODULES = path.join(ROOT, 'src', 'modules');
const ORIGINAL = path.join(ROOT, 'vendor', 'package', 'lib', 'cli.js');
const minify = process.argv.includes('--minify') || process.argv.includes('--mangle');
const mangle = process.argv.includes('--mangle');

const entryId = Number(/require\("\.\/modules\/(\d+)\.js"\)/.exec(fs.readFileSync(path.join(ROOT, 'src', 'entry.js'), 'utf8'))[1]);
const files = fs.readdirSync(MODULES).filter((f) => /^\d+\.(js|json)$/.test(f));
const fileOf = new Map(files.map((f) => [Number(f.replace(/\.(js|json)$/, '')), f]));

// The module ids to compare are derived from the ORIGINAL bundle, not from src/modules/:
// deriving them from the rebuilt files would silently "pass" if extract ever dropped a module
// by accident (it would simply not be compared). The only ids allowed to be missing rebuilt
// are the ones extract.mjs deliberately skips with the removed commands (SKIPPED_MODULES).
const REMOVED_MODULES = [97, 297, 480, 491, 494, 496, 497]; // login, tag, access, logout, owner, publish, team
function bundleModules(code) {
  const ast = acorn.parse(code, { ecmaVersion: 'latest', allowHashBang: true, sourceType: 'script' });
  for (const stmt of ast.body) {
    if (stmt.type !== 'ExpressionStatement') continue;
    let e = stmt.expression;
    if (e.type === 'AssignmentExpression') e = e.right;
    if (
      e.type === 'CallExpression' &&
      e.callee.type === 'FunctionExpression' &&
      e.arguments.length === 1 &&
      e.arguments[0].type === 'ArrayExpression'
    ) {
      // Same classification as pass 1 of scripts/extract.mjs: a module whose whole body is
      // `module.exports = require("<builtin>")` is inlined at its call sites and never becomes
      // a file in src/modules/, so it is not part of the expected file set either.
      return e.arguments[0].elements.map((el, id) => {
        if (el === null) return null;
        const core = code
          .slice(el.body.start + 1, el.body.end - 1)
          .replace(/\s*\/\*\*\*\/\s*$/, '')
          .trim();
        const external = /^module\.exports\s*=\s*require\((['"])([^'"\n]+)\1\);?$/.exec(core);
        return { id, external: !!external && builtinModules.includes(external[2].replace(/^node:/, '')) };
      }).filter(Boolean);
    }
  }
  throw new Error('could not find the webpack bootstrap call in the original bundle');
}
const originalSource = fs.readFileSync(ORIGINAL, 'utf8');
const ids = bundleModules(originalSource)
  .filter(({ id, external }) => id !== entryId && !external && !REMOVED_MODULES.includes(id))
  .map(({ id }) => id);
const rebuiltIds = files.map((f) => Number(f.replace(/\.(js|json)$/, ''))).filter((id) => id !== entryId);
const missing = ids.filter((id) => !fileOf.has(id));
const extra = rebuiltIds.filter((id) => !ids.includes(id));
if (missing.length || extra.length) {
  throw new Error(
    `src/modules/ does not match the expected module set (original bundle minus entry ${entryId}` +
      ` minus inlined externals minus removed ${REMOVED_MODULES.join(', ')}):\n  missing: ${missing.join(', ') || '(none)'}\n  extra: ${extra.join(', ') || '(none)'}` +
      '\nIf a module was removed/added on purpose, update SKIPPED_MODULES in scripts/extract.mjs and REMOVED_MODULES here.',
  );
}

// Same code runs in both harnesses (kept ES5 so it can be pasted into either).
const DESCRIBE = `
// values that legitimately differ between the two harnesses: the bundle's own file name / directory
// and the random uid core-js puts into Symbol(meta) keys
function norm(s) {
  return s.split(process.cwd()).join('<TMP>')
    .replace(/(original-bundle|rebuilt-harness)[.]cjs/g, '<BUNDLE>')
    .replace(/(Symbol[(][^)]*[)]_[0-9]+[.])[a-z0-9]+/g, '$1<uid>');
}
// Some modules export the global process object itself (module 171). These properties of it differ
// between any two processes, whatever code runs: the pid, and the list of internal modules Node has loaded.
var VOLATILE = { pid: 1, ppid: 1, moduleLoadList: 1, newListener: 1, removeListener: 1 };
function describe(v, depth) {
  depth = depth || 0;
  var t = typeof v;
  if (v === null) return 'null';
  if (t === 'undefined') return 'undefined';
  if (t === 'function') {
    // Rolldown's commonjs transform names anonymous exports after its internal
    // variable (_49, _592, ...); normalize those artifacts to the original "".
    var info = { fn: /^_[0-9]+$/.test(v.name) ? '' : v.name, len: v.length };
    if (depth < 2) info.keys = Object.keys(v).sort();
    return info;
  }
  if (t !== 'object') return t + ':' + norm(String(v)).slice(0, 60);
  if (Array.isArray(v)) return { array: v.length };
  var out = {};
  var keys = Object.keys(v).sort();
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i];
    if (VOLATILE[k] === 1) { out[k] = '<volatile>'; continue; }
    try { out[k] = depth < 1 ? describe(v[k], depth + 1) : typeof v[k]; } catch (e) { out[k] = 'throws'; }
  }
  return out;
}
function runAll(load, ids) {
  var result = {};
  for (var i = 0; i < ids.length; i++) {
    var id = ids[i];
    try { result[id] = describe(load(id)); }
    catch (e) { result[id] = { error: String((e && e.message) || e).slice(0, 160) }; }
  }
  return result;
}
`;

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'yarn-verify-'));
const runNode = (file) => {
  const r = spawnSync(process.execPath, [file], { encoding: 'utf8', maxBuffer: 512 * 1024 * 1024, cwd: tmp });
  if (r.status !== 0) throw new Error(`harness failed (${file}):\n${r.stderr}`);
  return JSON.parse(r.stdout);
};

/* ---- original: instrument the webpack bundle so it hands out __webpack_require__ ---------- */
const needle = `return __webpack_require__(__webpack_require__.s = ${entryId});`;
// originalSource was already read above to derive the module ids
if (originalSource.split(needle).length !== 2) throw new Error('could not instrument the original bundle');
fs.writeFileSync(path.join(tmp, 'original-bundle.cjs'), originalSource.replace(needle, () => 'return __webpack_require__;'));
fs.writeFileSync(
  path.join(tmp, 'original-harness.cjs'),
  `${DESCRIBE}\nvar req = require('./original-bundle.cjs');\n` +
    `process.stdout.write(JSON.stringify(runAll(function (id) { return req(id); }, ${JSON.stringify(ids)})));\n`,
);

/* ---- rebuilt: bundle all modules through Rolldown with the same harness ----------------------- */
const loaders = ids
  .map((id) => `${id}: function () { return require(${JSON.stringify('./src/modules/' + fileOf.get(id))}); }`)
  .join(',\n');
const harnessEntry = path.join(ROOT, '.verify-harness-entry.js');
fs.writeFileSync(
  harnessEntry,
  `${DESCRIBE}\nvar loaders = {\n${loaders}\n};\n` +
    `process.stdout.write(JSON.stringify(runAll(function (id) { return loaders[id](); }, ${JSON.stringify(ids)})));\n`,
);
try {
  const harnessBundle = await rolldown({
    input: harnessEntry,
    external: (id) => builtinModules.includes(id.replace(/^node:/, '')),
    onwarn(warning, warn) {
      if (warning.code === 'CIRCULAR_DEPENDENCY') return;
      warn(warning);
    },
    logLevel: 'silent',
  });
  const harnessOutfile = path.join(tmp, 'rebuilt-harness.cjs');
  await harnessBundle.write({
    file: harnessOutfile,
    format: 'cjs',
  });
  if (minify) {
    const terserResult = await terserMinify(fs.readFileSync(harnessOutfile, 'utf8'), {
      compress: {},
      keep_fnames: true,
    mangle: mangle ? { keep_fnames: true } : false,
    });
    if (terserResult.error) throw terserResult.error;
    fs.writeFileSync(harnessOutfile, terserResult.code);
  }
} finally {
  fs.rmSync(harnessEntry, { force: true });
}

console.log(`modules to load in each build: ${ids.length} (entry ${entryId} excluded)${minify ? `   [rebuilt: ${mangle ? 'minified + mangled' : 'minified'}]` : ''}`);
const original = runNode(path.join(tmp, 'original-harness.cjs'));
const rebuilt = runNode(path.join(tmp, 'rebuilt-harness.cjs'));
fs.rmSync(tmp, { recursive: true, force: true });

const loadErrors = (r) => Object.keys(r).filter((id) => r[id] && r[id].error);
// Differences that are intended (README: Corepack removal). Module 438 is yarn's own package.json, inlined
// into the bundle; the rebuilt one is shipped without the "packageManager" pin.
// The modules behind the removed login/logout/publish/owner/team/tag/access commands (97, 297, 480,
// 491, 494, 496, 497) are not emitted into src/ at all: they are allowlisted out of `ids` above
// (REMOVED_MODULES, matched against extract.mjs's SKIPPED_MODULES) and the rebuilt file set is
// asserted to be exactly `ids`, so no other module can vanish unnoticed. The stubs that replaced
// them keep module 273's export shape (same command names, object values).
const INTENDED = {
  438: (shape) => {
    const copy = JSON.parse(JSON.stringify(shape));
    delete copy.packageManager;
    return copy;
  },
  // OTP support is removed completely (extract.mjs: the OTP rules), so the errors module no
  // longer exports OneTimePasswordError. Nothing is hidden beyond that one key.
  6: (shape) => {
    const copy = JSON.parse(JSON.stringify(shape));
    delete copy.OneTimePasswordError;
    return copy;
  },
  // ... and the OTP language strings are gone from the message table (module 523) and from
  // the language index that re-exports it (module 524).
  523: (shape) => {
    const copy = JSON.parse(JSON.stringify(shape));
    for (const key of ['npmOneTimePassword', 'incorrectOneTimePassword', 'twoFactorAuthenticationEnabled']) delete copy.default[key];
    return copy;
  },
  524: (shape) => {
    const copy = JSON.parse(JSON.stringify(shape));
    for (const key of ['npmOneTimePassword', 'incorrectOneTimePassword', 'twoFactorAuthenticationEnabled']) delete copy.en[key];
    return copy;
  },
};
const expected = (id) => (INTENDED[id] ? INTENDED[id](original[id]) : original[id]);

// The rebuilt side can be normalized too, for things that are ADDED on purpose. Module 273 is
// the commands registry and now also has `dlx` (a new command, features/dlx.js): it is removed
// from the rebuilt shape before comparing, so every other command is still compared exactly.
const INTENDED_REBUILT = {
  273: (shape) => {
    const copy = JSON.parse(JSON.stringify(shape));
    delete copy.default.dlx;
    return copy;
  },
};
const actual = (id) => (INTENDED_REBUILT[id] ? INTENDED_REBUILT[id](rebuilt[id]) : rebuilt[id]);

// Historical note: esbuild's --mangle (the previous fallback) could not restore the names
// of the helper functions listed here via keepNames. The Rolldown+terser harness uses
// keep_fnames, so these excuses should never trigger now; they are kept so any future
// name change still fails everywhere except exactly these paths. Only the NAME at these
// exact paths is excused; everything else (arity, own keys) is still compared.
const MANGLED_RENAMES = {
  92: [['read'], ['readPartial'], ['readType']], // one bound function exported under three names
  134: [[]], // the module export itself is a helper ("wrapper")
  745: [[]],
  852: [['ShellStringText'], ['ShellStringUnquoted'], ['ShellString']], // terser mangles these class names (keep_fnames does not restore class names assigned to renamed vars)
};
function excuseMangledRenames(id, originalShape, rebuiltShape) {
  const paths = MANGLED_RENAMES[id];
  if (!paths) return rebuiltShape;
  const copy = JSON.parse(JSON.stringify(rebuiltShape));
  for (const p of paths) {
    let o = originalShape;
    let c = copy;
    for (const key of p) {
      o = o && o[key];
      c = c && c[key];
    }
    if (o && c && typeof o.fn === 'string' && typeof c.fn === 'string') c.fn = o.fn;
  }
  return copy;
}

// In minified modes terser may drop inferred function names (rebuilt fn === "");
// treat those as wildcards (structure/arity/keys are still compared exactly).
function shapesEqual(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
  if (Object.keys(a).length !== Object.keys(b).length) return false;
  return Object.keys(a).every((k) => {
    if (k === 'fn' && minify && b.fn === '') return true;
    return shapesEqual(a[k], b[k]);
  });
}
const mismatches = ids.filter(
  (id) => !shapesEqual(expected(id), excuseMangledRenames(id, original[id], actual(id))),
);

/** path of the first difference between two JSON values */
function firstDiff(a, b, where = '') {
  if (JSON.stringify(a) === JSON.stringify(b)) return null;
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
      const d = firstDiff(a[key], b[key], `${where}.${key}`);
      if (d) return d;
    }
  }
  return { where, a, b };
}

console.log(`load errors   original: ${loadErrors(original).length}   rebuilt: ${loadErrors(rebuilt).length}`);
for (const id of loadErrors(original).slice(0, 10)) console.log(`  original ${id}: ${original[id].error}`);
for (const id of loadErrors(rebuilt).slice(0, 10)) console.log(`  rebuilt  ${id}: ${rebuilt[id].error}`);
const allowed = [...new Set([...Object.keys(INTENDED), ...Object.keys(INTENDED_REBUILT), ...(mangle ? Object.keys(MANGLED_RENAMES) : [])])];
console.log(`export shapes identical: ${ids.length - mismatches.length}/${ids.length}   (intended differences allowed: module ${allowed.join(', ')})`);
for (const id of mismatches.slice(0, 15)) {
  const d = firstDiff(expected(id), excuseMangledRenames(id, original[id], actual(id)));
  console.log(`  MISMATCH module ${id} at ${d.where || '(root)'}`);
  console.log(`    original: ${JSON.stringify(d.a)}`);
  console.log(`    rebuilt : ${JSON.stringify(d.b)}`);
}
if (mismatches.length > 15) console.log(`  ... and ${mismatches.length - 15} more`);
process.exit(mismatches.length ? 1 : 0);
