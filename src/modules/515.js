// yarn@1.22.22 lib/cli.js - webpack module 515

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.DEFAULTS = undefined;

var _getIterator2;

function _load_getIterator() {
  return _getIterator2 = _interopRequireDefault(require("./4.js"));
}

var _assign;

function _load_assign() {
  return _assign = _interopRequireDefault(require("./23.js"));
}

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

var _constants;

function _load_constants() {
  return _constants = require("./13.js");
}

var _npmRegistry;

function _load_npmRegistry() {
  return _npmRegistry = _interopRequireDefault(require("./84.js"));
}

var _lockfile;

function _load_lockfile() {
  return _lockfile = require("./25.js");
}

var _fs;

function _load_fs() {
  return _fs = _interopRequireWildcard(require("./8.js"));
}

var _yarnVersion;

function _load_yarnVersion() {
  return _yarnVersion = require("./96.js");
}

function _interopRequireWildcard(obj) { if (obj && obj.__esModule) { return obj; } else { var newObj = {}; if (obj != null) { for (var key in obj) { if (Object.prototype.hasOwnProperty.call(obj, key)) newObj[key] = obj[key]; } } newObj.default = obj; return newObj; } }

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var userHome = require("./101.js").default;
var path = require("path");

var DEFAULTS = exports.DEFAULTS = {
  'version-tag-prefix': 'v',
  'version-git-tag': true,
  'version-commit-hooks': true,
  'version-git-sign': false,
  'version-git-message': 'v%s',

  'init-version': '1.0.0',
  'init-license': 'MIT',

  'save-prefix': '^',
  'bin-links': true,
  'ignore-scripts': false,
  'ignore-optional': false,
  registry: (_constants || _load_constants()).YARN_REGISTRY,
  'strict-ssl': true,
  'user-agent': [`yarn/${(_yarnVersion || _load_yarnVersion()).version}`, 'npm/?', `node/${process.version}`, process.platform, process.arch].join(' ')
};

var RELATIVE_KEYS = ['yarn-offline-mirror', 'cache-folder', 'global-folder', 'offline-cache-folder', 'yarn-path'];
var FOLDER_KEY = ['yarn-offline-mirror', 'cache-folder', 'global-folder', 'offline-cache-folder'];

var npmMap = {
  'version-git-sign': 'sign-git-tag',
  'version-tag-prefix': 'tag-version-prefix',
  'version-git-tag': 'git-tag-version',
  'version-commit-hooks': 'commit-hooks',
  'version-git-message': 'message'
};

var YarnRegistry = function (_NpmRegistry) {
  (0, (_inherits2 || _load_inherits()).default)(YarnRegistry, _NpmRegistry);

  function YarnRegistry(cwd, registries, requestManager, reporter, enableDefaultRc, extraneousRcFiles) {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, YarnRegistry);

    var _this = (0, (_possibleConstructorReturn2 || _load_possibleConstructorReturn()).default)(this, _NpmRegistry.call(this, cwd, registries, requestManager, reporter, enableDefaultRc, extraneousRcFiles));

    _this.homeConfigLoc = path.join(userHome, '.yarnrc');
    _this.homeConfig = {};
    return _this;
  }

  YarnRegistry.prototype.getOption = function getOption(key) {
    var val = this.config[key];

    // if this isn't set in a yarn config, then use npm
    if (typeof val === 'undefined') {
      val = this.registries.npm.getOption(npmMap[key]);
    }

    if (typeof val === 'undefined') {
      val = this.registries.npm.getOption(key);
    }

    // if this isn't set in a yarn config or npm config, then use the default (or undefined)
    if (typeof val === 'undefined') {
      val = DEFAULTS[key];
    }

    return val;
  };

  YarnRegistry.prototype.loadConfig = function () {
    var _ref = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* () {
      var locations = yield this.getPossibleConfigLocations('yarnrc', this.reporter);

      for (var _iterator = locations, _isArray = Array.isArray(_iterator), _i = 0, _iterator = _isArray ? _iterator : (0, (_getIterator2 || _load_getIterator()).default)(_iterator);;) {
        var _ref3;

        if (_isArray) {
          if (_i >= _iterator.length) break;
          _ref3 = _iterator[_i++];
        } else {
          _i = _iterator.next();
          if (_i.done) break;
          _ref3 = _i.value;
        }

        var _ref2 = _ref3;
        var isHome = _ref2[0];
        var loc = _ref2[1];
        var file = _ref2[2];

        var _parse = (0, (_lockfile || _load_lockfile()).parse)(file, loc),
            config = _parse.object;

        if (isHome) {
          this.homeConfig = config;
        }

        for (var _iterator2 = RELATIVE_KEYS, _isArray2 = Array.isArray(_iterator2), _i2 = 0, _iterator2 = _isArray2 ? _iterator2 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator2);;) {
          var _ref4;

          if (_isArray2) {
            if (_i2 >= _iterator2.length) break;
            _ref4 = _iterator2[_i2++];
          } else {
            _i2 = _iterator2.next();
            if (_i2.done) break;
            _ref4 = _i2.value;
          }

          var key = _ref4;

          var valueLoc = config[key];

          if (!this.config[key] && valueLoc) {
            var resolvedLoc = config[key] = path.resolve(path.dirname(loc), valueLoc);

            if (FOLDER_KEY.indexOf(key) !== -1) {
              yield (_fs || _load_fs()).mkdirp(resolvedLoc);
            }
          }
        }

        // merge with any existing environment variables
        var env = config.env;
        if (env) {
          var existingEnv = this.config.env;
          if (existingEnv) {
            this.config.env = (0, (_assign || _load_assign()).default)({}, env, existingEnv);
          }
        }

        this.config = (0, (_assign || _load_assign()).default)({}, config, this.config);
      }

      // default yarn config
      this.config = (0, (_assign || _load_assign()).default)({}, DEFAULTS, this.config);
    });

    function loadConfig() {
      return _ref.apply(this, arguments);
    }

    return loadConfig;
  }();

  YarnRegistry.prototype.saveHomeConfig = function () {
    var _ref5 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (config) {
      YarnRegistry.normalizeConfig(config);

      for (var key in config) {
        var val = config[key];

        // if the current config key was taken from home config then update
        // the global config
        if (this.homeConfig[key] === this.config[key]) {
          this.config[key] = val;
        }

        // update just the home config
        this.homeConfig[key] = config[key];
      }

      yield (_fs || _load_fs()).writeFilePreservingEol(this.homeConfigLoc, `${(0, (_lockfile || _load_lockfile()).stringify)(this.homeConfig)}\n`);
    });

    function saveHomeConfig(_x) {
      return _ref5.apply(this, arguments);
    }

    return saveHomeConfig;
  }();

  return YarnRegistry;
}((_npmRegistry || _load_npmRegistry()).default);

YarnRegistry.filename = 'yarn.json';
exports.default = YarnRegistry;

/***/ 
