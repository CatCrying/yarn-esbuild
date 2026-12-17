#!/usr/bin/env node
/**
 * fetch.mjs - download the `yarn` package from the npm registry (and nowhere else).
 *
 *   node scripts/fetch.mjs [version]      default: 1.22.22
 *
 * `npm pack` verifies the tarball against the integrity hash published in the
 * registry metadata, then the tarball is unpacked into vendor/package.
 */
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VENDOR = path.join(ROOT, 'vendor');
const VERSION = process.argv[2] || '1.22.22';
const REGISTRY = 'https://registry.npmjs.org/';
const shell = process.platform === 'win32';

// Everything downstream (the PATCHES / REMOVALS in scripts/extract.mjs, and the module-id
// allowlists in scripts/verify-modules.mjs) is written against this exact bundle: another
// yarn version has different module ids and different source text, so extraction would (at
// best) abort on a patch that no longer matches. Refuse up front - before touching vendor/ -
// instead of fetching something that cannot be extracted.
const SUPPORTED_VERSION = '1.22.22';

// sha512 of yarn-1.22.22.tgz as published on registry.npmjs.org, in npm's "integrity"
// format. `npm pack` already checks the tarball against the hash in the registry metadata;
// pinning the hash here too means a registry that answers with different metadata cannot
// silently swap the source code this project is built from.
const EXPECTED_INTEGRITY = 'sha512-prL3kGtyG7o9Z9Sv8IPfBNrWTDmXB4Qbes8A9rEzt6wkJV8mUvoirjU0Mp3GGAU06Y0XQyA3/2/RQFVuK7MTfg==';

if (VERSION !== SUPPORTED_VERSION) {
  console.error(
    `refusing to fetch yarn@${VERSION}: this project rebuilds yarn@${SUPPORTED_VERSION} only ` +
      `(the patches in scripts/extract.mjs are tied to that bundle). ` +
      `Run \`node scripts/fetch.mjs ${SUPPORTED_VERSION}\` (or with no argument).`,
  );
  process.exit(1);
}

fs.rmSync(VENDOR, { recursive: true, force: true });
fs.mkdirSync(VENDOR, { recursive: true });

const out = execFileSync('npm', ['pack', `yarn@${VERSION}`, `--registry=${REGISTRY}`, '--silent'], {
  cwd: VENDOR,
  encoding: 'utf8',
  shell,
});
const tarball = out.trim().split(/\r?\n/).pop();
const actualIntegrity = `sha512-${crypto.createHash('sha512').update(fs.readFileSync(path.join(VENDOR, tarball))).digest('base64')}`;
if (actualIntegrity !== EXPECTED_INTEGRITY) {
  fs.rmSync(VENDOR, { recursive: true, force: true });
  console.error(
    `integrity mismatch for ${tarball}:\n  expected ${EXPECTED_INTEGRITY}\n  got      ${actualIntegrity}\n` +
      'the registry answered with a different tarball; nothing was extracted.',
  );
  process.exit(1);
}
execFileSync('tar', ['-xzf', tarball], { cwd: VENDOR });

console.log(`fetched ${tarball} from ${REGISTRY} -> vendor/package`);
