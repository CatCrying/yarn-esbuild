// yarn@1.22.22 lib/cli.js - webpack module 202

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.FILE_PROTOCOL_PREFIX = undefined;

var _asyncToGenerator2;

function _load_asyncToGenerator() {
  return _asyncToGenerator2 = _interopRequireDefault(require("./2.js"));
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

var _path;

function _load_path() {
  return _path = _interopRequireDefault(require("path"));
}

var _invariant;

function _load_invariant() {
  return _invariant = _interopRequireDefault(require("./15.js"));
}

var _uuid;

function _load_uuid() {
  return _uuid = _interopRequireDefault(require("./114.js"));
}

var _errors;

function _load_errors() {
  return _errors = require("./6.js");
}

var _exoticResolver;

function _load_exoticResolver() {
  return _exoticResolver = _interopRequireDefault(require("./85.js"));
}

var _misc;

function _load_misc() {
  return _misc = _interopRequireWildcard(require("./28.js"));
}

var _fs;

function _load_fs() {
  return _fs = _interopRequireWildcard(require("./8.js"));
}

function _interopRequireWildcard(obj) { if (obj && obj.__esModule) { return obj; } else { var newObj = {}; if (obj != null) { for (var key in obj) { if (Object.prototype.hasOwnProperty.call(obj, key)) newObj[key] = obj[key]; } } newObj.default = obj; return newObj; } }

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var FILE_PROTOCOL_PREFIX = exports.FILE_PROTOCOL_PREFIX = 'file:';

var FileResolver = function (_ExoticResolver) {
  (0, (_inherits2 || _load_inherits()).default)(FileResolver, _ExoticResolver);

  function FileResolver(request, fragment) {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, FileResolver);

    var _this = (0, (_possibleConstructorReturn2 || _load_possibleConstructorReturn()).default)(this, _ExoticResolver.call(this, request, fragment));

    _this.loc = (_misc || _load_misc()).removePrefix(fragment, FILE_PROTOCOL_PREFIX);
    return _this;
  }

  FileResolver.isVersion = function isVersion(pattern) {
    return _ExoticResolver.isVersion.call(this, pattern) || this.prefixMatcher.test(pattern) || (_path || _load_path()).default.isAbsolute(pattern);
  };

  FileResolver.prototype.resolve = function () {
    var _ref = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* () {
      var _this2 = this;

      var loc = this.loc;
      if (!(_path || _load_path()).default.isAbsolute(loc)) {
        loc = (_path || _load_path()).default.resolve(this.config.lockfileFolder, loc);
      }

      if (this.config.linkFileDependencies) {
        var _registry = 'npm';
        var _manifest = { _uid: '', name: '', version: '0.0.0', _registry: _registry };
        _manifest._remote = {
          type: 'link',
          registry: _registry,
          hash: null,
          reference: loc
        };
        _manifest._uid = _manifest.version;
        return _manifest;
      }
      if (!(yield (_fs || _load_fs()).exists(loc))) {
        throw new (_errors || _load_errors()).MessageError(this.reporter.lang('doesntExist', loc, this.pattern.split('@')[0]));
      }

      var manifest = yield (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* () {
        try {
          return yield _this2.config.readManifest(loc, _this2.registry);
        } catch (e) {
          if (e.code === 'ENOENT') {
            return {
              // This is just the default, it can be overridden with key of dependencies
              name: (_path || _load_path()).default.dirname(loc),
              version: '0.0.0',
              _uid: '0.0.0',
              _registry: 'npm'
            };
          }

          throw e;
        }
      })();
      var registry = manifest._registry;
      (0, (_invariant || _load_invariant()).default)(registry, 'expected registry');

      manifest._remote = {
        type: 'copy',
        registry,
        hash: `${(_uuid || _load_uuid()).default.v4()}-${new Date().getTime()}`,
        reference: loc
      };

      manifest._uid = manifest.version;

      return manifest;
    });

    function resolve() {
      return _ref.apply(this, arguments);
    }

    return resolve;
  }();

  return FileResolver;
}((_exoticResolver || _load_exoticResolver()).default);

FileResolver.protocol = 'file';
FileResolver.prefixMatcher = /^\.{1,2}\//;
exports.default = FileResolver;

/***/ 
