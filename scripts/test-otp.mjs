#!/usr/bin/env node
/**
 * test-otp.mjs - OTP (one-time password) support is removed, and it stays removed.
 *
 * It used to be tested that NpmRegistry.request asked for a code and retried; now the
 * opposite must hold (see the OTP rules in scripts/extract.mjs):
 *   - an OTP challenge error from the request manager is not caught: it propagates
 *     unchanged, the reporter is never asked anything, there is no retry, no cache clear
 *   - no "npm-otp" header is ever sent, even if something sets registry.otp
 *   - BaseRegistry.setOtp (the login module's entry point) does not exist
 *
 * A unit-level test on purpose: ConsoleReporter.question rejects without a TTY, so an
 * end-to-end run through a pipe could never exercise a prompt anyway.
 *
 *   node scripts/test-otp.mjs
 */
import { rolldown } from 'rolldown';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { builtinModules } from 'node:module';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Kept ES5-ish (promise chains, no async/await) to match the harness style in verify-modules.mjs.
const HARNESS = `
var NpmRegistry = require('./src/modules/84.js').default;

// what the request manager in module 315 used to reject with on a 401 with an OTP challenge
function FakeOtpError(notice) {
  var err = new Error('otp challenge');
  err.name = 'OneTimePasswordError';
  err.notice = notice;
  return err;
}

function makeReporter(state) {
  return {
    lang: function (key) { return key; },
    info: function (msg) { state.infos.push(msg); },
    question: function (q) { state.questions.push(q); return Promise.resolve('123456'); },
  };
}

function makeRegistry(state, requestImpl) {
  var registry = Object.create(NpmRegistry.prototype);
  registry.config = {};
  registry.registries = { yarn: { getScopedOption: function () { return undefined; } } };
  registry.reporter = makeReporter(state);
  registry.requestManager = {
    request: requestImpl,
    clearCache: function () { state.clears++; },
  };
  registry.token = undefined;
  registry.getRegistry = function () { return 'https://registry.example.test/'; };
  return registry;
}

var results = {};

function scenarioChallengePropagates() {
  var state = { infos: [], questions: [], clears: 0 };
  var calls = [];
  var challenge = FakeOtpError('Two-factor authentication required');
  var registry = makeRegistry(state, function (params) {
    calls.push(params);
    return Promise.reject(challenge);
  });
  // even if something managed to set an otp, it must not be sent
  registry.otp = '654321';
  return registry.request('some-package').then(
    function () { results.challenge = { error: '(resolved)' }; },
    function (err) {
      results.challenge = {
        sameError: err === challenge,
        errorName: String(err && err.name),
        callCount: calls.length,
        questions: state.questions,
        infos: state.infos,
        clears: state.clears,
        sentOtpHeaders: calls.map(function (c) { return c.headers && c.headers['npm-otp']; }),
      };
    },
  );
}

function scenarioSetOtpGone() {
  var registry = makeRegistry({ infos: [], questions: [], clears: 0 }, function () { return Promise.resolve({}); });
  results.setOtp = { type: typeof registry.setOtp };
}

scenarioSetOtpGone();
scenarioChallengePropagates()
  .then(function () { process.stdout.write(JSON.stringify(results)); })
  .catch(function (err) {
    process.stdout.write(JSON.stringify({ fatal: String(err && err.stack || err) }));
  });
`;

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'yarn-otp-test-'));
try {
  const file = path.join(tmp, 'otp-harness.cjs');
  const harnessEntry = path.join(ROOT, '.test-otp-harness-entry.js');
  fs.writeFileSync(harnessEntry, HARNESS);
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
    await harnessBundle.write({ file, format: 'cjs' });
  } finally {
    fs.rmSync(harnessEntry, { force: true });
  }
  const run = spawnSync(process.execPath, [file], { encoding: 'utf8', cwd: tmp });
  if (run.status !== 0) throw new Error(`otp harness failed:\n${run.stderr}`);
  const results = JSON.parse(run.stdout);
  if (results.fatal) throw new Error(`otp harness failed:\n${results.fatal}`);

  const problems = [];
  const check = (label, actual, expected) => {
    if (JSON.stringify(actual) !== JSON.stringify(expected)) {
      problems.push(`${label}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
    }
  };

  const challenge = results.challenge || {};
  check('otp challenge: the error propagates unchanged', challenge.sameError, true);
  check('otp challenge: no retry request', challenge.callCount, 1);
  check('otp challenge: nothing is asked', challenge.questions, []);
  check('otp challenge: no "two factor" info message', challenge.infos, []);
  check('otp challenge: request cache is not cleared', challenge.clears, 0);
  check('otp challenge: no npm-otp header is sent', challenge.sentOtpHeaders, [undefined]);
  check('BaseRegistry.setOtp is gone', results.setOtp, { type: 'undefined' });

  if (problems.length) {
    console.error('FAIL  OTP support is removed (modules 6, 84, 150, 315, 504, 514)');
    for (const p of problems) console.error(`  ${p}`);
    process.exit(1);
  }
  console.log('ok    otp challenge error propagates: no prompt, no retry, no cache clear');
  console.log('ok    no npm-otp header is sent, and BaseRegistry.setOtp does not exist');
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
