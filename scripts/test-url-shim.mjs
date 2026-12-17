#!/usr/bin/env node
/**
 * test-url-shim.mjs - shims/url.js must behave exactly like Node's own url module, except that
 * parse(), resolve(), resolveObject() and format(<string>) do not trigger DEP0169 (Node 24).
 *
 *   1. each of those entry points, run in a process of its own, prints no deprecation warning
 *      (Node prints each deprecation code once per process, so they cannot share a process)
 *   2. results are identical to Node's: parse() for a corpus of URLs, resolve() / resolveObject() for the
 *      RFC 3986 examples plus what yarn uses, format() for strings, plain objects, Url and WHATWG URL objects
 *   3. every other export is Node's own, untouched
 *
 *   node scripts/test-url-shim.mjs
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const real = require('url');
const shim = require('../shims/url.js');
const shimPath = JSON.stringify(fileURLToPath(new URL('../shims/url.js', import.meta.url)));

/* ---------------------------------------------------------------- helpers */

// codes of the deprecation warnings a small program prints (each code is printed once per process)
const codesPrinted = (source) =>
  [...new Set(spawnSync(process.execPath, ['-e', source], { encoding: 'utf8' }).stderr.match(/DEP\d{4}/g) || [])].sort();

const outcome = (fn) => {
  try {
    return { value: fn() };
  } catch (err) {
    return { error: { name: err.name, code: err.code, message: err.message } };
  }
};

const problems = [];
const counts = {};
const check = (group, label, expected, actual) => {
  counts[group] = (counts[group] || 0) + 1;
  try {
    assert.deepStrictEqual(actual, expected);
  } catch {
    problems.push(`${group} ${label}\n  node: ${JSON.stringify(expected).slice(0, 300)}\n  shim: ${JSON.stringify(actual).slice(0, 300)}`);
  }
};

/* ----------------------------------------------------------------- corpora */

const urls = [
  // what yarn deals with
  'https://registry.yarnpkg.com/@babel/core/-/core-7.24.0.tgz',
  'https://registry.npmjs.org/lodash',
  'https://registry.npmjs.org/@scope%2fname',
  'http://user:pa%20ss@localhost:4873/path/to?x=1&y=2#frag',
  'https://github.com/user/repo/tarball/master',
  'git+https://github.com/user/repo.git#semver:^1.2.3',
  'git+ssh://git@github.com/user/repo.git#v1.0.0',
  'ssh://git@bitbucket.org:7999/team/repo.git',
  'git@github.com:user/repo.git',
  'git://github.com/user/repo.git',
  'github:user/repo#branch',
  'user/repo',
  'file:../local-pkg',
  'file:///abs/path/pkg.tgz',
  'file:C:\\Users\\me\\pkg',
  'link:./sibling',
  'npm:left-pad@1.3.0',
  '/relative/path?x=1',
  '../up/one',
  './here',
  'relative',
  '//cdn.example.com/x.js',
  '',
  // awkward input
  'HTTP://EXAMPLE.COM/A/B',
  'http://example.com:8080',
  'http://example.com:/x',
  'http://[::1]:3000/x',
  'http://[2001:db8::1]/',
  'http://exa mple.com/x y',
  'http://example.com/a b?c d#e f',
  'http://example.com\\path\\to',
  'http://ex%61mple.com/',
  'http://日本語.jp/パス?キー=値#節',
  'http://xn--wgv71a.jp/',
  'http://a.com:abc/',
  'http://@host/',
  'http://user@/x',
  'http://host/a?b=1&b=2&c',
  'http://host/?',
  'http://host/#',
  'http://host?q=1',
  'http://host#h',
  'javascript:alert(1)',
  'mailto:me@example.com',
  'data:text/plain;base64,SGk=',
  'ftp://ftp.example.com/pub/file.txt',
  'urn:isbn:0451450523',
  '  http://padded.example.com/  ',
  'http://a.com/\n\tb',
  'http:',
  'http:/',
  'http://',
  '///',
  '?just=query',
  '#just-hash',
  'x'.repeat(5000),
  'http://example.com/' + 'a/'.repeat(500),
];
const badInputs = [undefined, null, 123, {}, [], true, () => {}];
const options = [undefined, false, true];

const bases = [
  'http://a/b/c/d;p?q', // the base of RFC 3986 section 5.4
  'https://registry.yarnpkg.com',
  'https://registry.yarnpkg.com/',
  'https://registry.npmjs.org/@scope%2fname',
  'http://user:pw@host:8080/p/q?r#s',
  'file:///a/b/c',
  '/abs/path',
  'rel/path',
  '//cdn.example.com/x/y',
  'git+ssh://git@github.com/user/repo.git',
  'mailto:a@b.c',
  '',
];
const relatives = [
  // RFC 3986 section 5.4.1 / 5.4.2
  'g:h', 'g', './g', 'g/', '/g', '//g', '?y', 'g?y', '#s', 'g#s', 'g?y#s', ';x', 'g;x', 'g;x?y#s', '', '.', './',
  '..', '../', '../g', '../..', '../../', '../../g', '../../../g', '../../../../g', '/./g', '/../g', 'g.', '.g',
  'g..', '..g', './../g', './g/.', 'g/./h', 'g/../h', 'g;x=1/./y', 'g;x=1/../y', 'g?y/./x', 'g?y/../x',
  'g#s/./x', 'g#s/../x', 'http:g',
  // what yarn and its libraries pass
  'https://example.com/other', '../-/pkg-1.0.0.tgz', '@scope/name', '%40scope%2fname', 'name?x=1', '/-/npm/v1/security/audits',
];

const formatObjects = [
  { protocol: 'https', hostname: 'registry.yarnpkg.com', pathname: '/x', query: { a: 1, b: [2, 3] } },
  { protocol: 'http:', host: 'a.com:8080', pathname: 'x/y', search: '?z=1', hash: 'frag' },
  { auth: 'u:p@ss', host: 'h.com' },
  { protocol: 'file', pathname: '/a b/c#d' },
  { protocol: 'git+ssh', slashes: true, host: 'github.com', pathname: '/user/repo.git' },
  {},
];

/* ---------- 1. no warning from the shim, one process per entry point */

const entryPoints = {
  'parse(string)': `m.parse('http://a.com/x?y=1')`,
  'parse(string, true, true)': `m.parse('//a.com/x?y=1', true, true)`,
  'resolve(string, string)': `m.resolve('http://a.com/b/c', '../d')`,
  'resolveObject(string, string)': `m.resolveObject('http://a.com/b/c', '../d')`,
  'format(string)': `m.format('http://a.com/x')`,
  'format(object)': `m.format({ protocol: 'http', host: 'a.com', pathname: '/x' })`,
};
const report = [];
let failed = false;
for (const [name, code] of Object.entries(entryPoints)) {
  const nodeCodes = codesPrinted(`const m = require('url'); ${code}`);
  const shimCodes = codesPrinted(`const m = require(${shimPath}); ${code}`);
  report.push(`  ${name.padEnd(32)} node: ${(nodeCodes.join(', ') || 'quiet').padEnd(10)} shim: ${shimCodes.join(', ') || 'quiet'}`);
  if (shimCodes.length) failed = true;
}

// an invalid port is reported by Node's parser itself (DEP0170); the shim must leave that alone
const nodePort = codesPrinted(`require('url').parse('http://a.com:abc/')`);
const shimPort = codesPrinted(`require(${shimPath}).parse('http://a.com:abc/')`);
assert.deepEqual(shimPort, nodePort.filter((code) => code !== 'DEP0169'), 'the shim only drops DEP0169');
report.push(`  ${'parse(invalid port)'.padEnd(32)} node: ${(nodePort.join(', ') || 'quiet').padEnd(10)} shim: ${shimPort.join(', ') || 'quiet'}   (DEP0170 is Node's, left alone)`);

/* ---------- 2. same results as Node's own functions (their warnings silenced for the comparison) */

process.noDeprecation = true;

for (const input of urls) {
  for (const pq of options) {
    for (const sd of options) {
      check('parse', `(${JSON.stringify(input).slice(0, 60)}, ${pq}, ${sd})`, outcome(() => real.parse(input, pq, sd)), outcome(() => shim.parse(input, pq, sd)));
    }
  }
}
for (const input of badInputs) check('parse', `(${String(input)}) throws the same`, outcome(() => real.parse(input)), outcome(() => shim.parse(input)));
const existing = new real.Url();
assert.equal(shim.parse(existing), existing, 'a Url object is returned as it is');
assert.ok(shim.parse('http://example.com/x?y=1', true) instanceof real.Url, 'result is an instance of url.Url');

for (const base of bases) {
  for (const relative of relatives) {
    const label = `(${JSON.stringify(base)}, ${JSON.stringify(relative)})`;
    check('resolve', label, outcome(() => real.resolve(base, relative)), outcome(() => shim.resolve(base, relative)));
    check('resolveObject', label, outcome(() => real.resolveObject(base, relative)), outcome(() => shim.resolveObject(base, relative)));
  }
}
check('resolve', '(bad inputs)', badInputs.map((x) => outcome(() => real.resolve(x, 'a'))), badInputs.map((x) => outcome(() => shim.resolve(x, 'a'))));
check('resolve', '(bad relative)', badInputs.map((x) => outcome(() => real.resolve('http://a/b', x))), badInputs.map((x) => outcome(() => shim.resolve('http://a/b', x))));
assert.equal(shim.resolveObject('', 'x'), 'x', 'resolveObject without a source returns the relative part as it is');

for (const input of urls) check('format', `(${JSON.stringify(input).slice(0, 60)})`, outcome(() => real.format(input)), outcome(() => shim.format(input)));
for (const obj of formatObjects) check('format', `(${JSON.stringify(obj)})`, outcome(() => real.format(obj)), outcome(() => shim.format(obj)));
for (const input of urls.slice(0, 22)) {
  check('format', `(Url of ${JSON.stringify(input).slice(0, 50)})`, outcome(() => real.format(real.parse(input, true))), outcome(() => shim.format(shim.parse(input, true))));
}
for (const whatwg of ['http://a.com/x?y=1#z', 'https://u:p@h.com:8443/p/q?r=1#s', 'file:///a/b%20c']) {
  for (const opts of [undefined, { auth: false }, { fragment: false }, { search: false }, { unicode: true }]) {
    check('format', `(URL ${whatwg}, ${JSON.stringify(opts)})`, outcome(() => real.format(new real.URL(whatwg), opts)), outcome(() => shim.format(new real.URL(whatwg), opts)));
  }
}
check('format', '(bad inputs)', badInputs.map((x) => outcome(() => real.format(x))), badInputs.map((x) => outcome(() => shim.format(x))));

/* ---------- 3. everything else is Node's own */

const names = Object.getOwnPropertyNames(real).sort();
assert.deepEqual(Object.getOwnPropertyNames(shim).sort(), names, 'same set of exports');
const replaced = ['parse', 'resolve', 'resolveObject', 'format'];
for (const name of names) {
  if (replaced.includes(name)) assert.equal(shim[name].length, real[name].length, `${name}() has the same arity`);
  else assert.equal(shim[name], real[name], `export "${name}" is Node's own`);
}

/* ------------------------------------------------------------------ report */

if (problems.length) failed = true;
console.log(`node ${process.versions.node}`);
console.log('deprecation warnings per entry point, each in its own process:');
for (const line of report) console.log(line);
console.log('results identical to Node\'s own functions:');
for (const [group, n] of Object.entries(counts)) {
  const bad = problems.filter((p) => p.startsWith(`${group} `)).length;
  console.log(`  ${group.padEnd(14)} ${n - bad}/${n}`);
}
for (const p of problems.slice(0, 8)) console.log(`  MISMATCH ${p}`);
console.log(failed ? 'FAIL' : 'ok');
process.exit(failed ? 1 : 0);
