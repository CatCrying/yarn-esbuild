#!/usr/bin/env node
/**
 * extract.mjs - split the pre-built webpack bundle that the npm package `yarn`
 * ships (vendor/package/lib/cli.js) back into one CommonJS file per module,
 * so that esbuild can bundle it again.
 *
 * Output
 *   src/modules/<id>.js     one file per webpack module (id = webpack module id)
 *   src/modules/<id>.json   modules that were nothing but an inlined JSON document
 *   src/runtime.js          tiny stand-in for the helpers webpack hangs on __webpack_require__
 *   src/entry.js            entry point (what webpack called __webpack_require__.s)
 *   static/                 files copied to dist/ unchanged (bin/*, v8-compile-cache.js, ...)
 *
 * Rewrites applied to the module bodies (everything else is byte-for-byte the original):
 *   __webpack_require__(N)        ->  require("./N.js")  /  require("./N.json")  /  require("fs")
 *   __webpack_require__.d / .i    ->  provided by src/runtime.js
 *   source patches (see PATCHES): the "am I the entry module?" check in the CLI entry, the
 *     "packageManager" pin in yarn's own inlined manifest, `yarn create` without a shell, and the platform filter
 *     (os / cpu / libc) for optional packages
 *   Corepack support is cut out (see REMOVALS): the package-manager guard in main(), the two
 *     delegation branches (yarn init --2, yarn policies set-version) and preinstall.js
 *   The login / logout / publish / owner / team / tag / access commands are cut out (see
 *     REMOVED_COMMANDS and SKIPPED_MODULES): each registry entry becomes a "useless" stub that
 *     reports the command as removed, and the modules that implement only those commands are
 *     not emitted at all. OTP (one-time password) support is removed with them (see the OTP
 *     rules in REMOVALS). `whoami` never existed in yarn 1.22.22, so there is nothing to cut
 *     for it: it keeps falling through to `yarn run whoami`.
 *
 * Only data from the npm tarball is read; nothing is downloaded here.
 */
import fs from 'node:fs';
import path from 'node:path';
import { builtinModules } from 'node:module';
import { fileURLToPath } from 'node:url';
import * as acorn from 'acorn';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PKG = path.join(ROOT, 'vendor', 'package');
const SRC = path.join(ROOT, 'src');
const MODULES = path.join(SRC, 'modules');
const STATIC = path.join(ROOT, 'static');

/** Members of __webpack_require__ that module code may use (implemented in src/runtime.js). */
const RUNTIME_MEMBERS = new Set(['d', 'i', 'n', 'o']);

/**
 * Source patches, applied to the raw bundle text before it is parsed.
 * Each one must match exactly once, otherwise extraction aborts.
 */
const PATCHES = [
  {
    name: 'cli entry: "am I the entry module?"',
    why:
      'The CLI entry module starts yarn when webpack says it is the entry module ' +
      '(__webpack_require__.c[__webpack_require__.s] === module). After re-bundling there is no ' +
      'webpack module cache; inside the entry module the answer is true by construction, so ' +
      'loading lib/cli.js still runs yarn, exactly like the original bundle.',
    find: '__webpack_require__.c[__webpack_require__.s] === module',
    replace: 'true',
  },
  {
    name: 'inlined manifest: "packageManager" pin',
    why:
      "yarn's own package.json is inlined into the bundle. It carries a \"packageManager\" pin (yarn@1.22.17) " +
      "that only exists so Corepack can provision yarn for yarn's own development. Nothing reads it at run time.",
    find: '"packageManager":"yarn@1.22.17",',
    replace: '',
  },
  {
    name: 'yarn create: start the created program without a shell',
    why:
      'yarn create ran the created binary with spawn(command, args, { shell: true }). The shell splits and ' +
      'interprets the arguments a second time (so "two words" becomes two arguments and ";" starts a new command), ' +
      'and Node 24 warns about it (DEP0190). Without a shell the arguments arrive exactly as typed. Windows still ' +
      'needs cmd.exe for the .cmd shims: there the command line is joined here, exactly as Node would have done, ' +
      'and no args array is passed (that is what the warning is about). Windows is not tested.',
    find: 'yield (_child || _load_child()).spawn(command, rest, { stdio: `inherit`, shell: true, env });',
    replace: [
      "if (process.platform === 'win32') {",
      "      yield (_child || _load_child()).spawn([command].concat(rest).join(' '), [], { stdio: `inherit`, shell: true, env });",
      '    } else {',
      '      yield (_child || _load_child()).spawn(command, rest, { stdio: `inherit`, env });',
      '    }',
    ].join('\n'),
  },
  {
    name: 'errors: OneTimePasswordError removed from the exports chain',
    why:
      'OTP support is removed completely (see the OTP rules in REMOVALS); the error class is the last piece ' +
      'and is dropped from the errors module (module 6), both from the exports declaration chain and from ' +
      'the class itself. It was never part of yarn.lock or of any external contract this build keeps.',
    find: 'exports.OneTimePasswordError = exports.ResponseError =',
    replace: 'exports.ResponseError =',
  },
  {
    name: 'install: do not download optional packages built for another platform',
    why:
      'Yarn downloads every optional dependency and only then, in the compatibility check, leaves the ones for ' +
      'another os/cpu out of node_modules, so esbuild, rolldown, rollup, sharp, ... fill the cache with packages for ' +
      'every platform. features/platform-filter.js decides before the download, from the manifest, a local cache, or ' +
      "the registry's document for that one version (yarn.lock does not store os/cpu), and sets the flags that the " +
      'compatibility check would set. Anything it cannot tell is downloaded as before.',
    find: 'var manifests = yield (_packageFetcher || _load_packageFetcher()).fetch(_this2.resolver.getManifests(), _this2.config);',
    replace:
      'var manifests = yield (_packageFetcher || _load_packageFetcher()).fetch(' +
      'yield require("../../features/platform-filter.js").selectManifestsToFetch(_this2.resolver.getManifests(), _this2.config), ' +
      '_this2.config);',
  },
  {
    name: 'compatibility check: "libc" for optional packages',
    why:
      'Yarn only looks at "os" and "cpu", so on one machine it links both @rollup/rollup-linux-x64-gnu and ' +
      '@rollup/rollup-linux-x64-musl (same for rolldown, sharp, ...). Optional packages whose "libc" list excludes ' +
      "this machine's libc are now ignored like the ones for another os or cpu. Required packages are never " +
      'rejected because of libc.',
    find: "pushError(reporter.lang('incompatibleCPU', process.arch));\n  }",
    replace: [
      "pushError(reporter.lang('incompatibleCPU', process.arch));",
      '  }',
      '',
      '  // [patched by scripts/extract.mjs] libc (glibc / musl), for optional packages only',
      '  if (info.libc && info._reference && info._reference.optional &&',
      '      require("../../features/platform-filter.js").libcIncompatible(info.libc, config)) {',
      '    info._reference.ignore = true;',
      '    info._reference.incompatible = true;',
      '  }',
    ].join('\n'),
  },
];

/**
 * Node's "url" module is replaced by shims/url.js in every module that requires it: the only difference is
 * that url.parse() (flagged DEP0169 on Node 24) is called through the legacy Url class it wraps.
 */
const SHIMS = { url: '../../shims/url.js' };

/**
 * Corepack support is removed from the CLI, and so are the login/logout/publish/owner/team/tag/access
 * commands. The rules work on the syntax tree (so no long source excerpts have to be matched) and each
 * one must hit exactly once, otherwise extraction aborts.
 *
 *   drop      delete the statement / function declaration
 *   elseOnly  `if (test) { A } else { B }`  ->  `{ B }`   (the "running under Corepack" branch goes)
 *   replace   replace the matched node with `rule.replacement`
 *
 * A rule may carry `moduleId` to only apply inside that one webpack module.
 *
 * At the end of extraction nothing in src/ or static/ may mention Corepack any more.
 */
const ifTest = (text) => (node, src) => node.type === 'IfStatement' && src(node.test) === text;
const functionNamed = (name) => (node) => node.type === 'FunctionDeclaration' && node.id !== null && node.id.name === name;
const varNamed =
  (name) =>
  (node) =>
    node.type === 'VariableDeclaration' &&
    node.declarations.length === 1 &&
    node.declarations[0].id.type === 'Identifier' &&
    node.declarations[0].id.name === name;
const textIs = (text) => (node, src) => src(node) === text;
const statementTextIs = (text) => (node, src) => node.type === 'ExpressionStatement' && src(node) === text;
const propertyTextIs = (text) => (node, src) => node.type === 'Property' && src(node) === text;
const registryEntry =
  (commandName) =>
  (node, src) =>
    node.type === 'Property' &&
    !node.computed &&
    node.key.type === 'Identifier' &&
    node.key.name === commandName &&
    src(node.value) === `_${commandName} || _load_${commandName}()`;
const removedComment = (label) => `/* [removed by scripts/extract.mjs: ${label}] */`;

const REMOVALS = [
  {
    label: 'package-manager guard',
    kind: 'drop',
    why:
      'main() in the CLI entry refused to run when package.json has a "packageManager" field that is not ' +
      'yarn@0/1, unless COREPACK_ROOT or SKIP_YARN_COREPACK_CHECK was set.',
    match: ifTest('!process.env.COREPACK_ROOT && !process.env.SKIP_YARN_COREPACK_CHECK'),
  },
  {
    label: 'package-manager lookup',
    kind: 'drop',
    why: 'findPackageManager() was only used by that guard.',
    match: functionNamed('findPackageManager'),
  },
  {
    label: 'delegation branch',
    kind: 'elseOnly',
    why: '`yarn init --2` handed the work over when COREPACK_ROOT was set; only the regular branch is kept.',
    match: ifTest('flags[`2`] && process.env.COREPACK_ROOT'),
  },
  {
    label: 'delegation branch',
    kind: 'elseOnly',
    why: '`yarn policies set-version <berry|stable|canary>` did the same.',
    match: ifTest('process.env.COREPACK_ROOT'),
  },
];

/**
 * Commands removed from the CLI, on top of the Corepack cuts above. In the commands registry
 * (module 273) each entry is replaced by the same "useless" stub yarn itself uses for dedupe /
 * lockfile / prune (module 479): `yarn <cmd>` prints the removal message and exits 1, `yarn help`
 * does not list it, and `yarn <cmd> --help` shows the empty stub help. The lazy loaders for the
 * real implementations are dropped with them, so nothing kept references the modules in
 * SKIPPED_MODULES any more (extract aborts if one still does).
 *
 * `whoami` is deliberately not in this list: yarn 1.22.22 has no such command (no module, no
 * registry entry), so it already behaves as an unknown command falling through to `yarn run`.
 */
const REMOVED_COMMANDS = ['access', 'login', 'logout', 'owner', 'publish', 'tag', 'team'];
for (const commandName of REMOVED_COMMANDS) {
  const stub = `The ${commandName} command has been removed from this build.`;
  REMOVALS.push(
    {
      label: `removed command: ${commandName} (registry entry)`,
      kind: 'replace',
      moduleId: 273,
      why: `yarn ${commandName} registers the real command in module 273; it is replaced by a "useless" stub.`,
      match: registryEntry(commandName),
      replacement: `${commandName}: (0, (_useless || _load_useless()).default)(${JSON.stringify(stub)})`,
    },
    {
      label: `removed command: ${commandName} (loader variable)`,
      kind: 'drop',
      moduleId: 273,
      why: `var _${commandName} only held the removed command's module.`,
      match: varNamed(`_${commandName}`),
    },
    {
      label: `removed command: ${commandName} (loader function)`,
      kind: 'drop',
      moduleId: 273,
      why: `_load_${commandName}() only loaded the removed command's module.`,
      match: functionNamed(`_load_${commandName}`),
    },
  );
}

/**
 * OTP (one-time password) support is removed completely. `yarn login` used to be the only
 * thing that could set a registry OTP from flags/config, and it is gone; the interactive
 * prompt in NpmRegistry was kept for one round and is removed here as well. What is cut:
 *
 *   84  NpmRegistry: the "npm-otp" header, and the OneTimePasswordError branch that asked
 *       for a code, cleared the request cache and retried
 *   315 the request manager: a 401 with an OTP challenge is no longer turned into
 *       OneTimePasswordError (it is handled like any other 401)
 *   150 the Config field `otp` and 504 the global `--otp <otpcode>` option that fed it
 *   514 BaseRegistry.setOtp(), whose only caller was the login module
 *   6   the OneTimePasswordError class (see the PATCHES entry for its exports chain)
 *
 * A registry that demands an OTP now fails with the ordinary authorization error.
 */
REMOVALS.push(
  {
    label: 'OTP: npm-otp request header',
    kind: 'drop',
    moduleId: 84,
    why: 'this.otp can no longer be set (no --otp, no prompt, no login), so the header was dead code.',
    match: ifTest('this.otp'),
  },
  {
    label: 'OTP: prompt + cache clear + retry in NpmRegistry',
    kind: 'replace',
    moduleId: 84,
    why: 'OTP is not supported any more; the caught error is rethrown like any other.',
    match: ifTest('error instanceof (_errors || _load_errors()).OneTimePasswordError'),
    replacement: 'throw error;',
  },
  {
    label: 'OTP: login loader variable in NpmRegistry',
    kind: 'drop',
    moduleId: 84,
    why: 'var _login only held the login module for the removed OTP prompt.',
    match: varNamed('_login'),
  },
  {
    label: 'OTP: login loader function in NpmRegistry',
    kind: 'drop',
    moduleId: 84,
    why: '_load_login() only loaded the login module for the removed OTP prompt.',
    match: functionNamed('_load_login'),
  },
  {
    label: 'OTP: 401 OTP challenge in the request manager',
    kind: 'drop',
    moduleId: 315,
    why: 'without OTP support nothing could handle a OneTimePasswordError; a 401 is handled like any other.',
    match: ifTest("res.statusCode === 401 && res.headers['www-authenticate']"),
  },
  {
    label: 'OTP: config field',
    kind: 'drop',
    moduleId: 150,
    why: 'Config.otp was only read by the login module and the removed prompt.',
    match: statementTextIs("this.otp = opts.otp || '';"),
  },
  {
    label: 'OTP: --otp option',
    kind: 'drop',
    moduleId: 504,
    why: 'the global --otp flag fed Config.otp, which nothing reads any more.',
    match: statementTextIs(
      "(_commander || _load_commander()).default.option('--otp <otpcode>', 'one-time password for two factor authentication');",
    ),
  },
  {
    label: 'OTP: otp passed to config.init',
    kind: 'drop',
    moduleId: 504,
    why: 'the value of the removed --otp flag.',
    match: propertyTextIs('otp: (_commander || _load_commander()).default.otp'),
  },
  {
    label: 'OTP: BaseRegistry.setOtp',
    kind: 'drop',
    moduleId: 514,
    why: 'its only caller was the login module.',
    match: textIs('BaseRegistry.prototype.setOtp = function setOtp(otp) {\n    this.otp = otp;\n  }'),
  },
  {
    label: 'OTP: language string (prompt)',
    kind: 'drop',
    moduleId: 523,
    why: 'nothing asks for an OTP any more.',
    match: propertyTextIs("npmOneTimePassword: 'npm one-time password'"),
  },
  {
    label: 'OTP: language string (incorrect)',
    kind: 'drop',
    moduleId: 523,
    why: 'nothing validates an OTP any more.',
    match: propertyTextIs("incorrectOneTimePassword: 'Incorrect one-time password.'"),
  },
  {
    label: 'OTP: language string (2FA enabled)',
    kind: 'drop',
    moduleId: 523,
    why: 'nothing reacts to a 2FA challenge any more.',
    match: propertyTextIs("twoFactorAuthenticationEnabled: 'Two factor authentication enabled.'"),
  },
  {
    label: 'OTP: OneTimePasswordError class',
    kind: 'drop',
    moduleId: 6,
    why: 'nothing creates or catches it any more (request manager and NpmRegistry rules above).',
    match: varNamed('OneTimePasswordError'),
  },
  {
    label: 'OTP: _extendableBuiltin5 helper',
    kind: 'drop',
    moduleId: 6,
    why: 'it existed only for OneTimePasswordError.',
    match: functionNamed('_extendableBuiltin5'),
  },
);

/**
 * `yarn dlx` is a new command (features/dlx.js). It is registered in the commands registry
 * (module 273) right after `dedupe`, so the loops that add getDocsInfo and aliases see it like
 * any other command. The registry entry is the only change: the implementation is a feature
 * file, not patched yarn code.
 */
REMOVALS.push({
  label: 'new command: dlx (registry entry)',
  kind: 'replace',
  moduleId: 273,
  why: 'yarn 1.22.22 has no dlx command; features/dlx.js implements it.',
  match: propertyTextIs(
    'dedupe: (0, (_useless || _load_useless()).default)("The dedupe command isn\'t necessary. `yarn install` will already dedupe.")',
  ),
  replacement:
    'dedupe: (0, (_useless || _load_useless()).default)("The dedupe command isn\'t necessary. `yarn install` will already dedupe."),\n' +
    '  dlx: require("../../features/dlx.js")',
});

/**
 * Webpack modules that implement only the removed commands. They are not emitted into src/, so
 * they do not reach the esbuild bundle either (their only users in kept code were the registry
 * entries and loaders dropped above; the other login/tag users - publish, owner, team - are
 * skipped themselves). If a kept module still requires one of these, extraction aborts in
 * requireFor() instead of silently emitting a dangling require.
 *
 *   97 login (after inlining the OTP prompt into module 84 nothing kept needs it)
 *  297 tag     480 access   491 logout   494 owner   496 publish   497 team
 */
const SKIPPED_MODULES = new Set([97, 297, 480, 491, 494, 496, 497]);

for (const rule of REMOVALS) rule.hits = 0;

const RUNTIME_SOURCE = `'use strict';

// Stand-ins for the helpers that webpack 3 attaches to __webpack_require__.
// The extracted modules only use d() and i(); n() and o() are here for completeness.

var hasOwn = Object.prototype.hasOwnProperty;

// Object.prototype.hasOwnProperty.call
function o(object, property) {
  return hasOwn.call(object, property);
}

// define getter function for harmony exports
function d(exports, name, getter) {
  if (!o(exports, name)) {
    Object.defineProperty(exports, name, {
      configurable: false,
      enumerable: true,
      get: getter
    });
  }
}

// getDefaultExport function for compatibility with non-harmony modules
function n(module) {
  var getter = module && module.__esModule
    ? function getDefault() { return module['default']; }
    : function getModuleExports() { return module; };
  d(getter, 'a', getter);
  return getter;
}

// identity function for calling harmony imports with the correct context
function i(value) {
  return value;
}

module.exports = { d: d, n: n, o: o, i: i };
`;

/**
 * Files copied verbatim from the npm package into static/ (and from there into dist/).
 * preinstall.js is left out on purpose: its only job is to delete Corepack's "yarn" symlink before
 * `npm install -g yarn`; build.mjs drops the matching "preinstall" script from the manifest.
 */
const STATIC_FILES = [
  'bin/yarn',
  'bin/yarn.cmd',
  'bin/yarn.js',
  'bin/yarnpkg',
  'bin/yarnpkg.cmd',
  'lib/v8-compile-cache.js',
  'package.json',
  'LICENSE',
  'README.md',
];

/* ------------------------------------------------------------------ helpers */

const isFunction = (n) =>
  n.type === 'FunctionExpression' || n.type === 'FunctionDeclaration' || n.type === 'ArrowFunctionExpression';

const srcOf = (node) => code.slice(node.start, node.end);

/** Iterative pre-order walk (the AST is deep; recursion could overflow). Return false to skip a subtree. */
function walk(root, visit) {
  const stack = [[root, null, null]];
  while (stack.length) {
    const [node, parent, key] = stack.pop();
    if (visit(node, parent, key) === false) continue;
    for (const k of Object.keys(node)) {
      if (k === 'type' || k === 'start' || k === 'end') continue;
      const v = node[k];
      if (Array.isArray(v)) {
        for (let i = v.length - 1; i >= 0; i--) {
          const c = v[i];
          if (c && typeof c.type === 'string') stack.push([c, node, k]);
        }
      } else if (v && typeof v.type === 'string') {
        stack.push([v, node, k]);
      }
    }
  }
}

/** Does this function declare its own binding called `name`? (then `name` inside it is not ours) */
function rebinds(fn, name) {
  if (fn.type === 'FunctionExpression' && fn.id && fn.id.name === name) return true;
  if (fn.params.some((p) => p.type === 'Identifier' && p.name === name)) return true;
  if (fn.body.type !== 'BlockStatement') return false;
  for (const st of fn.body.body) {
    if (st.type === 'FunctionDeclaration' && st.id && st.id.name === name) return true;
    if (st.type === 'VariableDeclaration' && st.declarations.some((d) => d.id.type === 'Identifier' && d.id.name === name)) {
      return true;
    }
  }
  return false;
}

function locateBundle(ast) {
  for (const stmt of ast.body) {
    if (stmt.type !== 'ExpressionStatement') continue;
    let e = stmt.expression;
    if (e.type === 'AssignmentExpression') e = e.right; // module.exports = (function (modules) {...})([...])
    if (
      e.type === 'CallExpression' &&
      e.callee.type === 'FunctionExpression' &&
      e.arguments.length === 1 &&
      e.arguments[0].type === 'ArrayExpression'
    ) {
      return e;
    }
  }
  throw new Error('could not find the webpack bootstrap call in lib/cli.js');
}

/* --------------------------------------------------------------------- main */

const manifest = JSON.parse(fs.readFileSync(path.join(PKG, 'package.json'), 'utf8'));
let code = fs.readFileSync(path.join(PKG, 'lib', 'cli.js'), 'utf8');
console.log(`yarn@${manifest.version}  lib/cli.js  ${(code.length / 1e6).toFixed(2)} MB`);

for (const patch of PATCHES) {
  const matches = code.split(patch.find).length - 1;
  if (matches !== 1) throw new Error(`patch "${patch.name}": expected exactly 1 match, found ${matches}`);
  code = code.replace(patch.find, () => patch.replace);
  console.log(`patched: ${patch.name}`);
}

const t0 = Date.now();
const ast = acorn.parse(code, { ecmaVersion: 'latest', allowHashBang: true, sourceType: 'script' });
console.log(`parsed in ${Date.now() - t0} ms`);

const bundleCall = locateBundle(ast);
const entryMatch = /__webpack_require__\.s\s*=\s*(\d+)/.exec(code.slice(bundleCall.callee.start, bundleCall.callee.end));
if (!entryMatch) throw new Error('could not find the entry module id (__webpack_require__.s = N)');
const entryId = Number(entryMatch[1]);

/* ---- pass 1: collect modules and classify them -------------------------------------------- */

const infos = new Map(); // id -> { id, fn, params, bodyStart, bodyEnd, text, kind, name?, json? }
bundleCall.arguments[0].elements.forEach((el, id) => {
  if (el === null) return; // hole in the array
  if (el.type !== 'FunctionExpression') throw new Error(`module ${id}: unexpected ${el.type}`);
  const bodyStart = el.body.start + 1;
  const bodyEnd = el.body.end - 1;
  const text = code.slice(bodyStart, bodyEnd);
  const info = {
    id,
    fn: el,
    params: el.params.map((p) => (p.type === 'Identifier' ? p.name : null)),
    bodyStart,
    bodyEnd,
    text,
    kind: 'module',
  };

  // webpack ends every module body with an empty "/***/" marker comment
  const core = text.replace(/\s*\/\*\*\*\/\s*$/, '').trim();
  const external = /^module\.exports\s*=\s*require\((['"])([^'"\n]+)\1\);?$/.exec(core);
  if (external && builtinModules.includes(external[2].replace(/^node:/, ''))) {
    info.kind = 'external'; // module.exports = require("fs")  -> call sites use require("fs") directly
    info.name = external[2];
  } else if (external) {
    console.warn(`  note: module ${id} requires non-builtin "${external[2]}", kept as a module`);
  } else {
    const literal = /^module\.exports\s*=\s*([\[{][\s\S]*[\]}]);?$/.exec(core);
    if (literal) {
      try {
        JSON.parse(literal[1]);
        info.kind = 'json'; // module.exports = {...}  -> real .json file
        info.json = literal[1];
      } catch {
        /* a JS object literal, not JSON: keep as a normal module */
      }
    }
  }
  infos.set(id, info);
});

if (!infos.has(entryId)) throw new Error(`entry module ${entryId} not found`);

const requireFor = (id) => {
  if (SKIPPED_MODULES.has(id)) {
    throw new Error(
      `module ${id} is required but was removed with the login/logout/publish/owner/team/tag/access commands; ` +
        'a kept module still references it (see REMOVED_COMMANDS / SKIPPED_MODULES)',
    );
  }
  const target = infos.get(id);
  if (!target) throw new Error(`module ${id} is required but does not exist`);
  if (target.kind === 'external') return `require(${JSON.stringify(SHIMS[target.name] || target.name)})`;
  if (target.kind === 'json') return `require("./${id}.json")`;
  return `require("./${id}.js")`;
};

/* ---- pass 2: rewrite __webpack_require__ usage and emit files --------------------------------- */

fs.rmSync(SRC, { recursive: true, force: true });
fs.mkdirSync(MODULES, { recursive: true });

const stats = {
  signatures: new Map(),
  emitted: 0,
  json: 0,
  externals: new Set(),
  requireCalls: 0,
  members: {},
  withRuntime: 0,
  directives: 0,
  removedRequireVars: 0,
  skipped: new Set(),
};

for (const info of infos.values()) {
  const { id, fn, params } = info;
  const sig = params.join(', ');
  stats.signatures.set(sig, (stats.signatures.get(sig) || 0) + 1);

  if (SKIPPED_MODULES.has(id)) {
    stats.skipped.add(id);
    continue;
  }
  if (info.kind === 'external') {
    stats.externals.add(info.name);
    continue;
  }
  if (info.kind === 'json') {
    fs.writeFileSync(path.join(MODULES, `${id}.json`), info.json + '\n');
    stats.json++;
    continue;
  }

  const [pModule, pExports, pRequire] = params;
  const edits = []; // { start, end, text } with absolute offsets into `code`
  const members = {};
  const bare = [];
  const dead = []; // source ranges that are being deleted; nothing inside them is rewritten or counted
  const droppedFunctions = [];
  const identifierRefs = new Map();

  if (pRequire) {
    walk(fn.body, (node, parent, key) => {
      if (dead.some((r) => node.start >= r.start && node.end <= r.end)) return false;

      // a nested function that has its own __webpack_require__ (e.g. the webpack bundle that
      // is embedded inside the esprima module) must be left alone
      if (isFunction(node) && rebinds(node, pRequire)) return false;

      // Corepack support and the removed commands are cut out here (see REMOVALS)
      for (const rule of REMOVALS) {
        if (rule.moduleId !== undefined && rule.moduleId !== id) continue;
        if (!rule.match(node, srcOf)) continue;
        rule.hits++;
        if (rule.kind === 'drop') {
          // a dropped object property must take its separating comma with it, otherwise
          // `{ a: 1, /* removed */, b: 2 }` is a syntax error (a trailing comma before `}`
          // is legal, so nothing is removed when no comma follows)
          let end = node.end;
          if (node.type === 'Property') {
            const comma = /^\s*,/.exec(code.slice(end));
            if (comma) end += comma[0].length;
          }
          dead.push({ start: node.start, end });
          edits.push({ start: node.start, end, text: removedComment(rule.label) });
          if (node.type === 'FunctionDeclaration') droppedFunctions.push(node.id.name);
          return false;
        }
        if (rule.kind === 'replace') {
          dead.push({ start: node.start, end: node.end });
          edits.push({ start: node.start, end: node.end, text: rule.replacement });
          return false;
        }
        if (!node.alternate) throw new Error(`module ${id}: "${rule.label}" has no else branch to keep`);
        dead.push({ start: node.start, end: node.alternate.start }); // `if (test) { A } else `
        edits.push({ start: node.start, end: node.alternate.start, text: `${removedComment(rule.label)} ` });
        return true; // the else branch stays and is processed like any other code
      }
      if (node.type === 'Identifier') identifierRefs.set(node.name, (identifierRefs.get(node.name) || 0) + 1);

      // The rewrite below inserts calls to the free identifier `require`. A local binding with
      // that name would capture them ("require2 is not a function" after bundling), so:
      //  - drop webpack's leftover `var require;` (js-yaml's `var _require = require` trick), and
      //  - refuse to continue if a module binds `require` in any other way.
      if (node.type === 'VariableDeclaration') {
        const decl = node.declarations.find((d) => d.id.type === 'Identifier' && d.id.name === 'require');
        if (decl) {
          if (parent !== fn.body || node.declarations.length !== 1 || decl.init !== null) {
            throw new Error(`module ${id}: local variable named "require" (offset ${node.start}); cannot rewrite safely`);
          }
          edits.push({ start: node.start, end: node.end, text: '/* webpack artifact "var require;" removed (it would shadow the real require) */' });
          stats.removedRequireVars++;
        }
      }
      if (
        (isFunction(node) && (node.params.some((p) => p.type === 'Identifier' && p.name === 'require') || (node.id && node.id.name === 'require'))) ||
        (node.type === 'CatchClause' && node.param && node.param.type === 'Identifier' && node.param.name === 'require')
      ) {
        throw new Error(`module ${id}: function/catch binding named "require" (offset ${node.start}); cannot rewrite safely`);
      }

      if (node.type === 'CallExpression' && node.callee.type === 'Identifier' && node.callee.name === pRequire) {
        const arg = node.arguments[0];
        if (node.arguments.length === 1 && arg.type === 'Literal' && typeof arg.value === 'number') {
          edits.push({ start: node.start, end: node.end, text: requireFor(arg.value) });
          stats.requireCalls++;
          return false;
        }
        throw new Error(`module ${id}: dynamic __webpack_require__ call at offset ${node.start}`);
      }

      if (node.type === 'MemberExpression' && node.object.type === 'Identifier' && node.object.name === pRequire) {
        const name = node.computed ? '[computed]' : node.property.name;
        members[name] = (members[name] || 0) + 1;
        return true;
      }

      if (node.type === 'Identifier' && node.name === pRequire) {
        if (parent.type === 'MemberExpression' && key === 'object') return true; // counted above
        if (parent.type === 'MemberExpression' && key === 'property' && !parent.computed) return true;
        if (parent.type === 'Property' && key === 'key' && !parent.computed) return true;

        // Only two harmless uses of the bare identifier are known:
        //  1. typeof __webpack_require__               (the "is-webpack-bundle" module)
        //  2. function () {...}.call(exports, __webpack_require__, exports, module)
        //     webpack's rewrite of an AMD define() whose factory takes no parameters (lodash)
        const isTypeof = parent.type === 'UnaryExpression' && parent.operator === 'typeof';
        const isParamlessFactoryCall =
          parent.type === 'CallExpression' &&
          key === 'arguments' &&
          parent.callee.type === 'MemberExpression' &&
          !parent.callee.computed &&
          parent.callee.property.name === 'call' &&
          parent.callee.object.type === 'FunctionExpression' &&
          parent.callee.object.params.length === 0;
        if (!isTypeof && !isParamlessFactoryCall) {
          throw new Error(`module ${id}: unsupported bare reference to ${pRequire} (parent: ${parent.type}, offset ${node.start})`);
        }
        bare.push(isTypeof ? 'typeof' : 'amd-factory-call');
      }
      return true;
    });
  }

  for (const name of droppedFunctions) {
    if (identifierRefs.get(name)) throw new Error(`module ${id}: ${name}() is still referenced after it was removed`);
  }

  for (const [name, count] of Object.entries(members)) {
    if (!RUNTIME_MEMBERS.has(name)) throw new Error(`module ${id}: unsupported __webpack_require__.${name}`);
    stats.members[name] = (stats.members[name] || 0) + count;
  }

  // prelude: aliases for non-standard parameter names + the runtime helpers
  const prelude = [];
  if (pModule && pModule !== 'module') prelude.push(`var ${pModule} = module;`);
  if (pExports && pExports !== 'exports') prelude.push(`var ${pExports} = exports;`);
  if (Object.keys(members).length || bare.length) {
    prelude.push(`var ${pRequire} = require("../runtime.js");`);
    stats.withRuntime++;
  }
  if (prelude.length) {
    // it must go AFTER the directive prologue, otherwise "use strict" would stop being a directive
    let at = fn.body.start + 1;
    for (const st of fn.body.body) {
      if (st.type === 'ExpressionStatement' && typeof st.directive === 'string') {
        at = st.end;
        stats.directives++;
      } else break;
    }
    edits.push({ start: at, end: at, text: `\n${prelude.join('\n')}\n` });
  }

  // apply edits back to front so earlier offsets stay valid
  edits.sort((a, b) => b.start - a.start);
  let out = code.slice(info.bodyStart, info.bodyEnd);
  for (const e of edits) {
    out = out.slice(0, e.start - info.bodyStart) + e.text + out.slice(e.end - info.bodyStart);
  }

  const header = `// yarn@${manifest.version} lib/cli.js - webpack module ${id}${id === entryId ? ' (entry)' : ''}\n`;
  fs.writeFileSync(path.join(MODULES, `${id}.js`), header + out.replace(/^\r?\n/, '') + '\n');
  stats.emitted++;
}

for (const rule of REMOVALS) {
  if (rule.hits !== 1) throw new Error(`removal "${rule.label}" (${rule.why}) matched ${rule.hits} times, expected exactly 1`);
}

fs.writeFileSync(path.join(SRC, 'runtime.js'), RUNTIME_SOURCE);
fs.writeFileSync(
  path.join(SRC, 'entry.js'),
  `// Entry point of the bundle (what webpack called __webpack_require__.s).\nmodule.exports = require("./modules/${entryId}.js");\n`,
);

/* ---- static files ------------------------------------------------------------------------ */

fs.rmSync(STATIC, { recursive: true, force: true });
for (const rel of STATIC_FILES) {
  const dest = path.join(STATIC, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(path.join(PKG, rel), dest);
}

/* ---- audit: no Corepack code or text may be left ------------------------------------------ */

const leftovers = [];
const audit = (file) => {
  if (/corepack/i.test(fs.readFileSync(file, 'utf8'))) leftovers.push(path.relative(ROOT, file));
};
for (const name of fs.readdirSync(MODULES)) audit(path.join(MODULES, name));
for (const rel of STATIC_FILES) audit(path.join(STATIC, rel));
if (leftovers.length) throw new Error(`Corepack is still mentioned in: ${leftovers.join(', ')}`);

const plainUrl = fs.readdirSync(MODULES).filter((name) => /require\("url"\)/.test(fs.readFileSync(path.join(MODULES, name), 'utf8')));
if (plainUrl.length) throw new Error(`these modules still require node's url directly instead of shims/url.js: ${plainUrl.join(', ')}`);

// no emitted module may require a skipped (removed-command) module; requireFor() already
// aborts during the rewrite, this catches anything that only shows up as plain text
const skippedRequire = new RegExp(`require\\("\\./(${[...SKIPPED_MODULES].sort((a, b) => a - b).join('|')})\\.js"\\)`);
const dangling = fs
  .readdirSync(MODULES)
  .filter((name) => skippedRequire.test(fs.readFileSync(path.join(MODULES, name), 'utf8')));
if (dangling.length) throw new Error(`these modules still require a removed command module: ${dangling.join(', ')}`);

// general version of the same check: every `require("./N.js|json")` in an emitted module must
// point at a file that was actually emitted (catches a missing module here, with its name,
// instead of as an esbuild resolution error later)
const emittedFiles = new Set(fs.readdirSync(MODULES));
const missingTargets = [];
for (const name of emittedFiles) {
  if (!/^\d+\.(js|json)$/.test(name)) continue;
  const text = fs.readFileSync(path.join(MODULES, name), 'utf8');
  for (const match of text.matchAll(/require\("\.\/(\d+\.(?:js|json))"\)/g)) {
    if (!emittedFiles.has(match[1])) missingTargets.push(`${name} -> ${match[1]}`);
  }
}
if (missingTargets.length) throw new Error(`these modules require files that were not emitted: ${missingTargets.join(', ')}`);

/* ---- report ------------------------------------------------------------------------------ */

console.log('');
console.log(`modules in bundle     : ${infos.size}  (entry = ${entryId})`);
console.log(`  emitted as .js      : ${stats.emitted}`);
console.log(`  emitted as .json    : ${stats.json}`);
console.log(`  inlined externals   : ${infos.size - stats.emitted - stats.json - stats.skipped.size}  (${[...stats.externals].sort().join(', ')})`);
console.log(`  skipped (removed commands): ${stats.skipped.size}  (${[...stats.skipped].sort((a, b) => a - b).join(', ')})`);
console.log(`__webpack_require__(N) rewritten : ${stats.requireCalls}`);
console.log(`webpack "var require;" artifacts removed : ${stats.removedRequireVars}`);
console.log(`runtime helper usage : ${JSON.stringify(stats.members)}  (${stats.withRuntime} modules import src/runtime.js)`);
console.log('module signatures    :');
for (const [sig, n] of [...stats.signatures].sort((a, b) => b[1] - a[1])) console.log(`  ${String(n).padStart(4)}  (${sig})`);
console.log(`removals             : ${REMOVALS.map((r) => `${r.label} x${r.hits}`).join(', ')}  (audit: no Corepack mention left in src/ or static/)`);
console.log(`static files copied  : ${STATIC_FILES.length}`);
