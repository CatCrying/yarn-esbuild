// yarn@1.22.22 lib/cli.js - webpack module 273

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});

var _constants;

function _load_constants() {
  return _constants = _interopRequireWildcard(require("./13.js"));
}

/* [removed by scripts/extract.mjs: removed command: access (loader variable)] */

/* [removed by scripts/extract.mjs: removed command: access (loader function)] */

var _add;

function _load_add() {
  return _add = _interopRequireWildcard(require("./154.js"));
}

var _audit;

function _load_audit() {
  return _audit = _interopRequireWildcard(require("./289.js"));
}

var _autoclean;

function _load_autoclean() {
  return _autoclean = _interopRequireWildcard(require("./290.js"));
}

var _bin;

function _load_bin() {
  return _bin = _interopRequireWildcard(require("./481.js"));
}

var _cache;

function _load_cache() {
  return _cache = _interopRequireWildcard(require("./291.js"));
}

var _check;

function _load_check() {
  return _check = _interopRequireWildcard(require("./292.js"));
}

var _config;

function _load_config() {
  return _config = _interopRequireWildcard(require("./482.js"));
}

var _create;

function _load_create() {
  return _create = _interopRequireWildcard(require("./483.js"));
}

var _exec;

function _load_exec() {
  return _exec = _interopRequireWildcard(require("./484.js"));
}

var _generateLockEntry;

function _load_generateLockEntry() {
  return _generateLockEntry = _interopRequireWildcard(require("./485.js"));
}

var _global;

function _load_global() {
  return _global = _interopRequireWildcard(require("./116.js"));
}

var _help;

function _load_help() {
  return _help = _interopRequireWildcard(require("./486.js"));
}

var _import;

function _load_import() {
  return _import = _interopRequireWildcard(require("./487.js"));
}

var _info;

function _load_info() {
  return _info = _interopRequireWildcard(require("./488.js"));
}

var _init;

function _load_init() {
  return _init = _interopRequireWildcard(require("./489.js"));
}

var _install;

function _load_install() {
  return _install = _interopRequireWildcard(require("./41.js"));
}

var _licenses;

function _load_licenses() {
  return _licenses = _interopRequireWildcard(require("./490.js"));
}

var _link;

function _load_link() {
  return _link = _interopRequireWildcard(require("./293.js"));
}

/* [removed by scripts/extract.mjs: removed command: login (loader variable)] */

/* [removed by scripts/extract.mjs: removed command: login (loader function)] */

/* [removed by scripts/extract.mjs: removed command: logout (loader variable)] */

/* [removed by scripts/extract.mjs: removed command: logout (loader function)] */

var _list;

function _load_list() {
  return _list = _interopRequireWildcard(require("./294.js"));
}

var _node;

function _load_node() {
  return _node = _interopRequireWildcard(require("./492.js"));
}

var _outdated;

function _load_outdated() {
  return _outdated = _interopRequireWildcard(require("./493.js"));
}

/* [removed by scripts/extract.mjs: removed command: owner (loader variable)] */

/* [removed by scripts/extract.mjs: removed command: owner (loader function)] */

var _pack;

function _load_pack() {
  return _pack = _interopRequireWildcard(require("./155.js"));
}

var _policies;

function _load_policies() {
  return _policies = _interopRequireWildcard(require("./495.js"));
}

/* [removed by scripts/extract.mjs: removed command: publish (loader variable)] */

/* [removed by scripts/extract.mjs: removed command: publish (loader function)] */

var _remove;

function _load_remove() {
  return _remove = _interopRequireWildcard(require("./295.js"));
}

var _run;

function _load_run() {
  return _run = _interopRequireWildcard(require("./296.js"));
}

/* [removed by scripts/extract.mjs: removed command: tag (loader variable)] */

/* [removed by scripts/extract.mjs: removed command: tag (loader function)] */

/* [removed by scripts/extract.mjs: removed command: team (loader variable)] */

/* [removed by scripts/extract.mjs: removed command: team (loader function)] */

var _unplug;

function _load_unplug() {
  return _unplug = _interopRequireWildcard(require("./499.js"));
}

var _unlink;

function _load_unlink() {
  return _unlink = _interopRequireWildcard(require("./498.js"));
}

var _upgrade;

function _load_upgrade() {
  return _upgrade = _interopRequireWildcard(require("./194.js"));
}

var _version;

function _load_version() {
  return _version = _interopRequireWildcard(require("./299.js"));
}

var _versions;

function _load_versions() {
  return _versions = _interopRequireWildcard(require("./500.js"));
}

var _why;

function _load_why() {
  return _why = _interopRequireWildcard(require("./501.js"));
}

var _workspaces;

function _load_workspaces() {
  return _workspaces = _interopRequireWildcard(require("./503.js"));
}

var _workspace;

function _load_workspace() {
  return _workspace = _interopRequireWildcard(require("./502.js"));
}

var _upgradeInteractive;

function _load_upgradeInteractive() {
  return _upgradeInteractive = _interopRequireWildcard(require("./298.js"));
}

var _useless;

function _load_useless() {
  return _useless = _interopRequireDefault(require("./479.js"));
}

var _aliases;

function _load_aliases() {
  return _aliases = _interopRequireDefault(require("./288.js"));
}

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

function _interopRequireWildcard(obj) { if (obj && obj.__esModule) { return obj; } else { var newObj = {}; if (obj != null) { for (var key in obj) { if (Object.prototype.hasOwnProperty.call(obj, key)) newObj[key] = obj[key]; } } newObj.default = obj; return newObj; } }

var chalk = require("./33.js");


var getDocsLink = function getDocsLink(name) {
  return `${(_constants || _load_constants()).YARN_DOCS}${name || ''}`;
};
var getDocsInfo = function getDocsInfo(name) {
  return 'Visit ' + chalk.bold(getDocsLink(name)) + ' for documentation about this command.';
};

var commands = {
  access: (0, (_useless || _load_useless()).default)("The access command has been removed from this build."),
  add: _add || _load_add(),
  audit: _audit || _load_audit(),
  autoclean: _autoclean || _load_autoclean(),
  bin: _bin || _load_bin(),
  cache: _cache || _load_cache(),
  check: _check || _load_check(),
  config: _config || _load_config(),
  create: _create || _load_create(),
  dedupe: (0, (_useless || _load_useless()).default)("The dedupe command isn't necessary. `yarn install` will already dedupe."),
  dlx: require("../../features/dlx.js"),
  exec: _exec || _load_exec(),
  generateLockEntry: _generateLockEntry || _load_generateLockEntry(),
  global: _global || _load_global(),
  help: _help || _load_help(),
  import: _import || _load_import(),
  info: _info || _load_info(),
  init: _init || _load_init(),
  install: _install || _load_install(),
  licenses: _licenses || _load_licenses(),
  link: _link || _load_link(),
  lockfile: (0, (_useless || _load_useless()).default)("The lockfile command isn't necessary. `yarn install` will produce a lockfile."),
  login: (0, (_useless || _load_useless()).default)("The login command has been removed from this build."),
  logout: (0, (_useless || _load_useless()).default)("The logout command has been removed from this build."),
  list: _list || _load_list(),
  node: _node || _load_node(),
  outdated: _outdated || _load_outdated(),
  owner: (0, (_useless || _load_useless()).default)("The owner command has been removed from this build."),
  pack: _pack || _load_pack(),
  policies: _policies || _load_policies(),
  prune: (0, (_useless || _load_useless()).default)("The prune command isn't necessary. `yarn install` will prune extraneous packages."),
  publish: (0, (_useless || _load_useless()).default)("The publish command has been removed from this build."),
  remove: _remove || _load_remove(),
  run: _run || _load_run(),
  tag: (0, (_useless || _load_useless()).default)("The tag command has been removed from this build."),
  team: (0, (_useless || _load_useless()).default)("The team command has been removed from this build."),
  unplug: _unplug || _load_unplug(),
  unlink: _unlink || _load_unlink(),
  upgrade: _upgrade || _load_upgrade(),
  version: _version || _load_version(),
  versions: _versions || _load_versions(),
  why: _why || _load_why(),
  workspaces: _workspaces || _load_workspaces(),
  workspace: _workspace || _load_workspace(),
  upgradeInteractive: _upgradeInteractive || _load_upgradeInteractive()
};

for (var key in commands) {
  commands[key].getDocsInfo = getDocsInfo(key);
}

for (var _key in (_aliases || _load_aliases()).default) {
  commands[_key] = commands[(_aliases || _load_aliases()).default[_key]];
  commands[_key].getDocsInfo = getDocsInfo(_key);
}

exports.default = commands;

/***/ 
