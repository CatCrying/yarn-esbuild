'use strict';

/**
 * yarn dlx <package[@version]> [binary] [...args]
 *
 * Runs a binary of a package without adding it to the project (like npx, or `yarn dlx` in
 * Yarn 2+). This is a new command, registered in the commands registry by a rule in
 * scripts/extract.mjs; yarn 1.22.22 has no dlx.
 *
 * How it works: the package is installed into yarn's global folder with the same code
 * `yarn global add` uses (install into the global folder, link the binaries into the global
 * bin folder), and then the requested binary is started from there with the arguments. The
 * global folder doubles as the cache: a second `yarn dlx` of the same package is fast, and
 * nothing is written to the project.
 *
 *   - `binary` may be left out when the package has exactly one binary (or a string "bin")
 *   - the binary runs with the project's directory as cwd and yarn's lifecycle environment
 *   - on Windows the command line is joined and run through cmd.exe, like `yarn create`
 */
const fs = require('fs');
const path = require('path');

const errors = require('../src/modules/6.js');
const child = require('../src/modules/57.js');
const lifecycle = require('../src/modules/100.js');
const globalCli = require('../src/modules/116.js');
const { normalizePattern } = require('../src/modules/52.js');

const USAGE = 'Usage: yarn dlx <package[@version]> [binary] [...args]';

/**
 * The manifest of the package that was just added, for the binary list: from the global
 * node_modules for registry specs (the name is in the pattern), or from the target itself
 * for file: / link: specs (where the pattern is a path, not a package name).
 */
function manifestOf(config, spec, projectCwd) {
  const candidates = [path.join(config.globalFolder, 'node_modules', normalizePattern(spec).name, 'package.json')];
  for (const prefix of ['file:', 'link:']) {
    if (!spec.startsWith(prefix)) continue;
    const target = spec.slice(prefix.length);
    candidates.push(path.resolve(projectCwd, target, 'package.json'), path.resolve(config.globalFolder, target, 'package.json'));
  }
  for (const file of candidates) {
    try {
      return JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch (_) {}
  }
  return null;
}

/** the binaries a package declares: [{ name, path }] */
function binariesOf(manifest) {
  if (!manifest) return [];
  if (typeof manifest.bin === 'string') {
    return [{ name: manifest.name.replace(/^@[^/]+\//, ''), path: manifest.bin }];
  }
  return Object.keys(manifest.bin || {}).map((name) => ({ name, path: manifest.bin[name] }));
}

async function run(config, reporter, flags, args) {
  const spec = args[0];
  if (!spec || spec.startsWith('-')) {
    throw new errors.MessageError(USAGE);
  }
  const requestedBinary = args[1];
  const rest = args.slice(2);
  const projectCwd = config.cwd; // `global add` switches config.cwd to the global folder

  // install (or update) the package in the global folder - the same code path as `yarn create`
  await globalCli.run(config, reporter, {}, ['add', spec]);

  const manifest = manifestOf(config, spec, projectCwd);
  const name = manifest ? manifest.name : normalizePattern(spec).name;
  const binaries = binariesOf(manifest);
  const available = binaries.map((b) => b.name).join(', ') || '(none)';
  let binary = requestedBinary;
  if (!binary) {
    if (binaries.length !== 1) {
      throw new errors.MessageError(
        binaries.length === 0
          ? `${name} has no binary; nothing to run (binaries: ${available})`
          : `${name} has ${binaries.length} binaries, say which one: ${available}\n${USAGE}`,
      );
    }
    binary = binaries[0].name;
  }

  const binFolder = await globalCli.getBinFolder(config, {});
  const command = path.resolve(binFolder, binary);
  let commandExists = false;
  try {
    commandExists = fs.existsSync(command);
  } catch (_) {}
  if (!commandExists) {
    throw new errors.MessageError(`Binary "${binary}" not found in ${binFolder} (binaries of ${name}: ${available})`);
  }

  const env = await lifecycle.makeEnv('dlx', projectCwd, config);
  if (process.platform === 'win32') {
    // a .cmd shim needs cmd.exe; join the command line exactly like `yarn create` does
    await child.spawn([command].concat(rest).join(' '), [], { stdio: 'inherit', shell: true, env });
  } else {
    await child.spawn(command, rest, { stdio: 'inherit', env });
  }
}

function setFlags(commander) {
  commander.description('Runs a binary from a package without adding it to the project (like npx).');
  commander.usage('dlx <package[@version]> [binary] [...args]');
}

function hasWrapper() {
  return true;
}

module.exports = { run, setFlags, hasWrapper };
