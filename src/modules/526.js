// yarn@1.22.22 lib/cli.js - webpack module 526

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});

var _extends2;

function _load_extends() {
  return _extends2 = _interopRequireDefault(require("./24.js"));
}

var _assign;

function _load_assign() {
  return _assign = _interopRequireDefault(require("./23.js"));
}

var _keys;

function _load_keys() {
  return _keys = _interopRequireDefault(require("./14.js"));
}

var _promise;

function _load_promise() {
  return _promise = _interopRequireDefault(require("./7.js"));
}

var _classCallCheck2;

function _load_classCallCheck() {
  return _classCallCheck2 = _interopRequireDefault(require("./3.js"));
}

var _possibleConstructorReturn2;

function _load_possibleConstructorReturn() {
  return _possibleConstructorReturn2 = _interopRequireDefault(require("./11.js"));
}

var _inherits2;

function _load_inherits() {
  return _inherits2 = _interopRequireDefault(require("./10.js"));
}

var _packageRequest;

function _load_packageRequest() {
  return _packageRequest = _interopRequireDefault(require("./117.js"));
}

var _baseResolver;

function _load_baseResolver() {
  return _baseResolver = _interopRequireDefault(require("./118.js"));
}

var _workspaceLayout;

function _load_workspaceLayout() {
  return _workspaceLayout = _interopRequireDefault(require("./87.js"));
}

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var invariant = require("./15.js");

var WorkspaceResolver = function (_BaseResolver) {
  (0, (_inherits2 || _load_inherits()).default)(WorkspaceResolver, _BaseResolver);

  WorkspaceResolver.isWorkspace = function isWorkspace(pattern, workspaceLayout) {
    return !!workspaceLayout && !!workspaceLayout.getManifestByPattern(pattern);
  };

  function WorkspaceResolver(request, fragment, workspaceLayout) {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, WorkspaceResolver);

    var _this = (0, (_possibleConstructorReturn2 || _load_possibleConstructorReturn()).default)(this, _BaseResolver.call(this, request, fragment));

    _this.workspaceLayout = workspaceLayout;
    return _this;
  }

  WorkspaceResolver.prototype.resolve = function resolve(downloadedManifest) {
    var workspace = this.workspaceLayout.getManifestByPattern(this.request.pattern);
    invariant(workspace, 'expected workspace');
    var manifest = workspace.manifest,
        loc = workspace.loc;

    if (manifest._remote && manifest._remote.registryRemote) {
      return (_promise || _load_promise()).default.resolve(manifest); //already downloaded
    }
    var registry = manifest._registry;
    invariant(registry, 'expected reference');
    var hash = '';
    var registryRemote = void 0;
    if (downloadedManifest && manifest.version === downloadedManifest.version) {
      registryRemote = downloadedManifest._remote;
      invariant(registryRemote, 'missing remote info');
      hash = registryRemote.hash;
      //override any local changes to manifest
      (0, (_keys || _load_keys()).default)(manifest).forEach(function (k) {
        return k.startsWith('_') || delete manifest[k];
      });
      (0, (_assign || _load_assign()).default)(manifest, downloadedManifest);
    } else if (manifest._remote && manifest._remote.hash) {
      invariant(workspace.manifest._remote, 'missing remote info');
      registryRemote = workspace.manifest._remote.registryRemote;
      hash = manifest._remote.hash;
    }
    if (registryRemote) {
      registryRemote = (0, (_extends2 || _load_extends()).default)({}, registryRemote);
    }

    manifest._remote = (0, (_assign || _load_assign()).default)(manifest._remote || {}, {
      type: 'workspace',
      registryRemote,
      registry,
      hash,
      reference: loc
    });

    manifest._uid = manifest.version;

    return (_promise || _load_promise()).default.resolve(manifest);
  };

  return WorkspaceResolver;
}((_baseResolver || _load_baseResolver()).default);

exports.default = WorkspaceResolver;

/***/ 
