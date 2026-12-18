'use strict';

/**
 * Platform filter: do not download optional packages that cannot run on this machine.
 *
 * Packages such as esbuild, rolldown, rollup, sharp or @swc/core list one optional dependency per platform
 * (@esbuild/linux-x64, @esbuild/darwin-arm64, ...), each with "os", "cpu" and sometimes "libc" fields. Yarn 1
 * downloads ALL of them into its cache and only afterwards, in the compatibility check, decides to leave
 * the wrong ones out of node_modules. Two reasons it cannot do better on its own:
 *
 *   - yarn.lock does not store os/cpu, so with a lockfile the fields are only known after the download;
 *   - "libc" (glibc or musl) is not looked at at all, so both the -gnu and the -musl package get linked.
 *
 * What this module does, called from two places (patched in by scripts/extract.mjs):
 *
 *   selectManifestsToFetch()  the install's fetch step: optional packages from the npm registry that do not
 *                             match this machine get the same flags the compatibility check would set
 *                             (ref.ignore, ref.incompatible) and are left out of the download list.
 *   libcIncompatible()        the compatibility check: optional packages for the other libc are ignored
 *
 * Where the fields come from, cheapest first: the manifest (resolved from the registry just now), the platform
 * cache (<global folder>/.platform-info.json, kept across `yarn cache clean`; the old location inside the yarn
 * cache is still read), the registry's document for that one version (~2 KB; the
 * abbreviated packument yarn asks for has os and cpu but not libc). If nothing can be learned the package is
 * downloaded as before, so the worst case is the old behaviour.
 *
 * Only optional packages are ever skipped. The filter is off with --ignore-platform, with
 * `platform-filter false` in .yarnrc (or YARN_PLATFORM_FILTER=false), and, for downloading, when a
 * yarn-offline-mirror is configured: a mirror has to hold every platform.
 */

const fs = require('fs');
const path = require('path');

/* ------------------------------------------------------------------ this machine */

let libcOfThisMachine; // undefined: not looked up yet, null: not Linux or unknown

/** "glibc", "musl", or null when this is not Linux or it cannot be told */
function detectLibc() {
  if (process.platform !== 'linux') return null;

  // Node's diagnostic report names the glibc version it runs on; builds for musl have none
  try {
    const report = process.report;
    if (report && typeof report.getReport === 'function') {
      try {
        report.excludeNetwork = true; // enumerating network interfaces can be slow
      } catch (_) {}
      const header = report.getReport().header;
      if (header && typeof header === 'object') return header.glibcVersionRuntime ? 'glibc' : 'musl';
    }
  } catch (_) {}

  // fall back to the loader that the system ships
  try {
    const ldd = fs.readFileSync('/usr/bin/ldd', 'latin1');
    if (/musl/i.test(ldd)) return 'musl';
    if (/glibc|GNU libc|GNU C Library/i.test(ldd)) return 'glibc';
  } catch (_) {}
  try {
    if (fs.readdirSync('/lib').some((name) => /^ld-musl-/.test(name))) return 'musl';
  } catch (_) {}
  return null;
}

function currentPlatform() {
  return {
    os: process.platform,
    cpu: process.arch,
    get libc() {
      if (libcOfThisMachine === undefined) libcOfThisMachine = detectLibc();
      return libcOfThisMachine;
    },
  };
}

function describePlatform(platform) {
  return [platform.os, platform.cpu, platform.libc].filter(Boolean).join(' ');
}

/* ----------------------------------------------------------------------- matching */

// the only libc names npm defines; anything else in a "libc" list is not guessed at (see understoodLibcList)
const KNOWN_LIBC = new Set(['glibc', 'musl']);

/** npm's rule for the "os", "cpu" and "libc" lists: a plain entry allows, "!entry" forbids (same as yarn's own) */
function listAllows(list, actual) {
  let onlyBlacklist = true;
  let hasBlacklist = false;
  for (const item of list) {
    if (item[0] === '!') {
      hasBlacklist = true;
      if (actual === item.slice(1)) return false;
    } else {
      onlyBlacklist = false;
      if (item === actual) return true;
    }
  }
  return hasBlacklist && onlyBlacklist;
}

/** a "libc" list is only used when every entry is a libc that npm defines: a package must never be dropped on a guess */
const understoodLibcList = (list) => list.every((item) => KNOWN_LIBC.has(String(item).replace(/^!/, '')));

/** the first of "os", "cpu", "libc" that rules the package out on this platform, or null */
function firstMismatch(fields, platform) {
  for (const dimension of ['os', 'cpu', 'libc']) {
    const list = fields[dimension];
    if (!Array.isArray(list) || list.length === 0) continue;
    const actual = platform[dimension];
    if (actual == null) continue; // not known on this machine: cannot rule anything out
    if (dimension === 'libc' && !understoodLibcList(list)) continue;
    if (!listAllows(list, actual)) return dimension;
  }
  return null;
}

/* ----------------------------------------------------------------------- settings */

function optionIsOff(config) {
  let value;
  try {
    value = config.getOption('platform-filter');
  } catch (_) {}
  return value === false || value === 0 || (typeof value === 'string' && /^(false|0|no|off)$/i.test(value.trim()));
}

/** applies to what gets linked: off with --ignore-platform or `platform-filter false` */
function linkFilterEnabled(config) {
  return !config.ignorePlatform && !optionIsOff(config);
}

/** applies to what gets downloaded: additionally off when an offline mirror is being filled */
function downloadFilterEnabled(config) {
  if (!linkFilterEnabled(config)) return false;
  try {
    return !config.getOfflineMirrorPath();
  } catch (_) {
    return true;
  }
}

/* ------------------------------------------------------------------------- cache */

// The cache lives in the global folder, not in the yarn cache: its entries are keyed by the
// tarball url of a published (immutable) version, so they stay valid when the yarn cache is
// cleaned, and `yarn cache clean` no longer throws the knowledge away.
function cacheFile(config) {
  return path.join(config.globalFolder || config.cacheFolder, '.platform-info.json');
}

/** where it used to live (inside the yarn cache); still read so existing caches are not lost */
function legacyCacheFile(config) {
  return path.join(config.cacheFolder, '.platform-info.json');
}

function readEntries(file) {
  try {
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (data && data.version === 1 && data.entries && typeof data.entries === 'object') return data.entries;
  } catch (_) {}
  return {};
}

/** { <tarball url>: { os, cpu, libc? } }, where a missing key means "not known" and null means "none" */
function loadCache(config) {
  return Object.assign({}, readEntries(legacyCacheFile(config)), readEntries(cacheFile(config)));
}

// entries are tiny (~100 bytes); the cap only keeps a cache that is never cleaned from growing forever
const MAX_CACHE_ENTRIES = 5000;

function saveCache(config, learned) {
  try {
    const file = cacheFile(config);
    const entries = loadCache(config); // another yarn may have added entries meanwhile
    let changed = false;
    for (const key of Object.keys(learned)) {
      if (JSON.stringify(entries[key]) !== JSON.stringify(learned[key])) changed = true;
      entries[key] = learned[key];
    }
    if (!changed) return; // do not rewrite the file on every install
    const keys = Object.keys(entries);
    for (const key of keys.slice(0, Math.max(0, keys.length - MAX_CACHE_ENTRIES))) delete entries[key];
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const temporary = `${file}.${process.pid}.tmp`;
    fs.writeFileSync(temporary, JSON.stringify({ version: 1, entries }));
    fs.renameSync(temporary, file);
  } catch (_) {
    // a cache that cannot be written is not worth failing an install for
  }
}

/* ----------------------------------------------------------------------- helpers */

const listOrNull = (value) => (Array.isArray(value) && value.length > 0 ? value : null);

/** the npm tarball remotes that this filter may skip: only yarn.lock-stable ones, never git/link/workspace */
function isSkippable(ref) {
  const remote = ref.remote;
  return Boolean(
    ref.optional === true &&
      remote &&
      remote.type === 'tarball' &&
      remote.registry === 'npm' &&
      remote.integrity &&
      (remote.resolved || remote.reference),
  );
}

const keyOf = (ref) => ref.remote.resolved || ref.remote.reference;

/** what is known about a package: the platform cache, plus what the manifest says if it came from the registry */
function knownFields(manifest, cached) {
  const known = Object.assign({}, cached);
  if (Array.isArray(manifest.os) && manifest.os.length) known.os = manifest.os;
  if (Array.isArray(manifest.cpu) && manifest.cpu.length) known.cpu = manifest.cpu;
  if (Array.isArray(manifest.libc) && manifest.libc.length) known.libc = manifest.libc;
  return known;
}

/** does the registry have to be asked before we can tell? */
function needsRegistry(known, platform) {
  if (known.os === undefined && known.cpu === undefined) return true; // nothing known, could be anything
  // restricted to some os and it is ours: only the per-version document says whether libc is restricted too
  return platform.libc != null && known.libc === undefined && Array.isArray(known.os);
}

/** the registry's document for exactly this version, which (unlike the abbreviated packument) has libc */
async function askRegistry(config, ref) {
  const document = await config.registries.npm.request(`${ref.name.replace('/', '%2f')}/${ref.version}`, {}, ref.name);
  if (!document || typeof document !== 'object' || document.version !== ref.version) return null;
  return { os: listOrNull(document.os), cpu: listOrNull(document.cpu), libc: listOrNull(document.libc) };
}

async function runPool(items, limit, worker) {
  let next = 0;
  const lanes = [];
  for (let i = 0; i < Math.min(limit, items.length); i++) {
    lanes.push(
      (async () => {
        while (next < items.length) await worker(items[next++]);
      })(),
    );
  }
  await Promise.all(lanes);
}

/* ----------------------------------------------------------------------- the filter */

async function select(manifests, config) {
  if (!downloadFilterEnabled(config)) return manifests;

  const platform = currentPlatform();
  const cache = loadCache(config);
  const learned = {};
  const skipped = new Map(); // manifest -> why
  const toAsk = [];

  const seen = new Set();
  const candidates = [];
  for (const manifest of manifests) {
    const ref = manifest && manifest._reference;
    if (!ref || seen.has(ref)) continue;
    seen.add(ref);
    if (isSkippable(ref)) candidates.push({ manifest, ref, key: keyOf(ref), known: knownFields(manifest, cache[keyOf(ref)]) });
  }
  if (candidates.length === 0) return manifests;

  const judge = (candidate) => {
    const dimension = firstMismatch(candidate.known, platform);
    if (dimension) {
      skipped.set(candidate.manifest, `${dimension} ${JSON.stringify(candidate.known[dimension])} does not match this machine`);
      return true;
    }
    return false;
  };

  // A package below a skipped parent is never linked either (yarn only installs the optional
  // dependencies of packages it keeps), so do not download it - and do not ask the registry
  // about it. Parent links are pattern strings (PackageReference.dependencies) resolved through
  // the patterns of the manifests. Only skip when EVERY parent is skipped: a package shared
  // with a kept parent is still needed. When a pattern cannot be resolved to a known reference
  // nothing is skipped (no guessing).
  const refs = [];
  const seenRefs = new Set();
  for (const manifest of manifests) {
    const ref = manifest && manifest._reference;
    if (!ref || seenRefs.has(ref)) continue;
    seenRefs.add(ref);
    refs.push(ref);
  }
  const manifestByRef = new Map();
  for (const manifest of manifests) {
    const ref = manifest && manifest._reference;
    if (ref && !manifestByRef.has(ref)) manifestByRef.set(ref, manifest);
  }
  const refByPattern = new Map();
  for (const ref of refs) for (const pattern of ref.patterns || []) refByPattern.set(pattern, ref);
  const parentsOf = new Map(); // ref -> Set of refs that depend on it
  for (const ref of refs) {
    for (const pattern of ref.dependencies || []) {
      const child = refByPattern.get(pattern);
      if (!child) continue;
      if (!parentsOf.has(child)) parentsOf.set(child, new Set());
      parentsOf.get(child).add(ref);
    }
  }
  const skippedRefs = new Set();
  const propagateToChildren = () => {
    for (const manifest of skipped.keys()) skippedRefs.add(manifest._reference);
    let propagated = true;
    while (propagated) {
      propagated = false;
      for (const ref of refs) {
        if (skippedRefs.has(ref) || !isSkippable(ref)) continue; // required packages are never skipped
        const parents = parentsOf.get(ref);
        if (!parents || parents.size === 0) continue;
        let everyParentSkipped = true;
        for (const parent of parents) {
          if (!skippedRefs.has(parent)) {
            everyParentSkipped = false;
            break;
          }
        }
        if (!everyParentSkipped) continue;
        skippedRefs.add(ref);
        skipped.set(manifestByRef.get(ref), 'its parent is skipped');
        propagated = true;
      }
    }
  };

  for (const candidate of candidates) {
    // what the manifest already says (os/cpu from a fresh resolution) is worth keeping for later runs
    if (candidate.manifest.os || candidate.manifest.cpu) {
      learned[candidate.key] = Object.assign({}, cache[candidate.key], {
        os: listOrNull(candidate.manifest.os),
        cpu: listOrNull(candidate.manifest.cpu),
      });
    }
    if (judge(candidate)) continue;
    if (needsRegistry(candidate.known, platform)) toAsk.push(candidate);
  }

  // first round: what the already known fields decided also decides their children
  propagateToChildren();

  // ask the registry about the rest, unless the package is in the yarn cache already (then there
  // is nothing to save) or its parent is already known to be skipped (nothing to install either)
  const stillNeeded = toAsk.filter((candidate) => !skipped.has(candidate.manifest));
  if (stillNeeded.length > 0 && !config.offline) {
    const limit = Math.max(1, Number(config.networkConcurrency) || 8);
    await runPool(stillNeeded, limit, async (candidate) => {
      try {
        if (await config.isValidModuleDest(config.generateModuleCachePath(candidate.ref))) return;
        const answer = await askRegistry(config, candidate.ref);
        if (!answer) return; // cannot tell: download it like yarn always did
        candidate.known = answer;
        learned[candidate.key] = answer;
        judge(candidate);
      } catch (_) {
        // registry without that endpoint, no permission, network trouble: download it like yarn always did
      }
    });
  }

  // second round: an answer may have skipped a parent whose children were asked already
  propagateToChildren();

  if (learned && Object.keys(learned).length > 0) saveCache(config, learned);
  if (skipped.size === 0) return manifests;

  const reporter = config.reporter;
  for (const [manifest, why] of skipped) {
    const ref = manifest._reference;
    // the same flags the compatibility check sets for an optional package that does not fit
    ref.ignore = true;
    ref.incompatible = true;
    if (reporter.verbose) reporter.verbose(`${ref.name}@${ref.version}: not downloaded, ${why}`);
  }
  reporter.info(
    `Skipped downloading ${skipped.size} optional package${skipped.size === 1 ? '' : 's'} built for other platforms ` +
      `(this machine: ${describePlatform(platform)}).`,
  );
  return manifests.filter((manifest) => !skipped.has(manifest));
}

/** the install's fetch step calls this with the manifests it is about to download */
async function selectManifestsToFetch(manifests, config) {
  try {
    return await select(manifests, config);
  } catch (error) {
    // an optimization must never break an install: fall back to downloading everything
    if (config.reporter && config.reporter.verbose) config.reporter.verbose(`platform filter skipped: ${error && error.message}`);
    return manifests;
  }
}

/** the compatibility check calls this for the "libc" list of a package; true means: ignore this optional package */
function libcIncompatible(libc, config) {
  if (!linkFilterEnabled(config)) return false;
  if (!Array.isArray(libc) || libc.length === 0 || !understoodLibcList(libc)) return false;
  const actual = currentPlatform().libc;
  return actual != null && !listAllows(libc, actual);
}

module.exports = {
  selectManifestsToFetch,
  libcIncompatible,
  // for the tests
  currentPlatform,
  detectLibc,
  firstMismatch,
  listAllows,
};
