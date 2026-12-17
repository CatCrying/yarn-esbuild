// yarn@1.22.22 lib/cli.js - webpack module 87

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});

var _classCallCheck2;

function _load_classCallCheck() {
  return _classCallCheck2 = _interopRequireDefault(require("./3.js"));
}

var _normalizePattern2;

function _load_normalizePattern() {
  return _normalizePattern2 = require("./52.js");
}

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var semver = require("./27.js");

var WorkspaceLayout = function () {
  function WorkspaceLayout(workspaces, config) {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, WorkspaceLayout);

    this.workspaces = workspaces;
    this.config = config;
  }

  WorkspaceLayout.prototype.getWorkspaceManifest = function getWorkspaceManifest(key) {
    return this.workspaces[key];
  };

  WorkspaceLayout.prototype.getManifestByPattern = function getManifestByPattern(pattern) {
    var _normalizePattern = (0, (_normalizePattern2 || _load_normalizePattern()).normalizePattern)(pattern),
        name = _normalizePattern.name,
        range = _normalizePattern.range;

    var workspace = this.getWorkspaceManifest(name);
    if (!workspace || !semver.satisfies(workspace.manifest.version, range, this.config.looseSemver)) {
      return null;
    }
    return workspace;
  };

  return WorkspaceLayout;
}();

exports.default = WorkspaceLayout;

/***/ 
