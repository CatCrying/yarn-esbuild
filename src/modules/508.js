// yarn@1.22.22 lib/cli.js - webpack module 508

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});

var _extends2;

function _load_extends() {
  return _extends2 = _interopRequireDefault(require("./24.js"));
}

var _asyncToGenerator2;

function _load_asyncToGenerator() {
  return _asyncToGenerator2 = _interopRequireDefault(require("./2.js"));
}

var _promise;

function _load_promise() {
  return _promise = _interopRequireDefault(require("./7.js"));
}

var _classCallCheck2;

function _load_classCallCheck() {
  return _classCallCheck2 = _interopRequireDefault(require("./3.js"));
}

var _packageFetcher;

function _load_packageFetcher() {
  return _packageFetcher = require("./197.js");
}

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var WorkspaceFetcher = function () {
  function WorkspaceFetcher(dest, remote, config) {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, WorkspaceFetcher);

    this.config = config;
    this.dest = dest;
    this.registry = remote.registry;
    this.workspaceDir = remote.reference;
    this.registryRemote = remote.registryRemote;
  }

  WorkspaceFetcher.prototype.setupMirrorFromCache = function setupMirrorFromCache() {
    return (_promise || _load_promise()).default.resolve();
  };

  WorkspaceFetcher.prototype.fetch = function () {
    var _ref = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* () {
      var pkg = yield this.config.readManifest(this.workspaceDir, this.registry);

      if (this.registryRemote) {
        yield this.fetchRemoteWorkspace(this.registryRemote, pkg);
      }

      return {
        resolved: null,
        hash: '',
        cached: false,
        dest: this.dest,
        package: (0, (_extends2 || _load_extends()).default)({}, pkg, {
          _uid: pkg.version
        })
      };
    });

    function fetch() {
      return _ref.apply(this, arguments);
    }

    return fetch;
  }();

  WorkspaceFetcher.prototype.fetchRemoteWorkspace = function fetchRemoteWorkspace(remote, manifest) {
    return (0, (_packageFetcher || _load_packageFetcher()).fetchOneRemote)(remote, manifest.name, manifest.version, this.dest, this.config);
  };

  return WorkspaceFetcher;
}();

exports.default = WorkspaceFetcher;

/***/ 
