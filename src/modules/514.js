// yarn@1.22.22 lib/cli.js - webpack module 514

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});

var _getIterator2;

function _load_getIterator() {
  return _getIterator2 = _interopRequireDefault(require("./4.js"));
}

var _asyncToGenerator2;

function _load_asyncToGenerator() {
  return _asyncToGenerator2 = _interopRequireDefault(require("./2.js"));
}

var _extends2;

function _load_extends() {
  return _extends2 = _interopRequireDefault(require("./24.js"));
}

var _promise;

function _load_promise() {
  return _promise = _interopRequireDefault(require("./7.js"));
}

var _keys;

function _load_keys() {
  return _keys = _interopRequireDefault(require("./14.js"));
}

var _classCallCheck2;

function _load_classCallCheck() {
  return _classCallCheck2 = _interopRequireDefault(require("./3.js"));
}

var _misc;

function _load_misc() {
  return _misc = require("./28.js");
}

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var objectPath = require("./244.js");

var path = require("path");

var BaseRegistry = function () {
  function BaseRegistry(cwd, registries, requestManager, reporter, enableDefaultRc, extraneousRcFiles) {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, BaseRegistry);

    this.reporter = reporter;
    this.requestManager = requestManager;
    this.registries = registries;
    this.config = {};
    this.folder = '';
    this.token = '';
    this.loc = '';
    this.cwd = cwd;
    this.enableDefaultRc = enableDefaultRc;
    this.extraneousRcFiles = extraneousRcFiles;
  }

  // the filename to use for package metadata


  //


  //

  //


  //


  //


  //


  //


  //


  // absolute folder name to insert modules


  // relative folder name to put these modules


  BaseRegistry.prototype.setToken = function setToken(token) {
    this.token = token;
  };

  /* [removed by scripts/extract.mjs: OTP: BaseRegistry.setOtp] */;

  BaseRegistry.prototype.getOption = function getOption(key) {
    return this.config[key];
  };

  BaseRegistry.prototype.getAvailableRegistries = function getAvailableRegistries() {
    var config = this.config;
    return (0, (_keys || _load_keys()).default)(config).reduce(function (registries, option) {
      if (option === 'registry' || option.split(':')[1] === 'registry') {
        registries.push(config[option]);
      }
      return registries;
    }, []);
  };

  BaseRegistry.prototype.loadConfig = function loadConfig() {
    return (_promise || _load_promise()).default.resolve();
  };

  BaseRegistry.prototype.checkOutdated = function checkOutdated(config, name, range) {
    return (_promise || _load_promise()).default.reject(new Error('unimplemented'));
  };

  BaseRegistry.prototype.saveHomeConfig = function saveHomeConfig(config) {
    return (_promise || _load_promise()).default.reject(new Error('unimplemented'));
  };

  BaseRegistry.prototype.request = function request(pathname) {
    var opts = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};

    return this.requestManager.request((0, (_extends2 || _load_extends()).default)({
      url: pathname
    }, opts));
  };

  BaseRegistry.prototype.init = function () {
    var _ref = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* () {
      var overrides = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {};

      this.mergeEnv('yarn_');
      yield this.loadConfig();

      for (var _iterator = (0, (_keys || _load_keys()).default)(overrides), _isArray = Array.isArray(_iterator), _i = 0, _iterator = _isArray ? _iterator : (0, (_getIterator2 || _load_getIterator()).default)(_iterator);;) {
        var _ref2;

        if (_isArray) {
          if (_i >= _iterator.length) break;
          _ref2 = _iterator[_i++];
        } else {
          _i = _iterator.next();
          if (_i.done) break;
          _ref2 = _i.value;
        }

        var override = _ref2;

        var val = overrides[override];

        if (val !== undefined) {
          this.config[override] = val;
        }
      }
      this.loc = path.join(this.cwd, this.folder);
    });

    function init() {
      return _ref.apply(this, arguments);
    }

    return init;
  }();

  BaseRegistry.normalizeConfig = function normalizeConfig(config) {
    for (var key in config) {
      config[key] = BaseRegistry.normalizeConfigOption(config[key]);
    }
    return config;
  };

  BaseRegistry.normalizeConfigOption = function normalizeConfigOption(val) {
    if (val === 'true') {
      return true;
    } else if (val === 'false') {
      return false;
    } else {
      return val;
    }
  };

  BaseRegistry.prototype.mergeEnv = function mergeEnv(prefix) {
    // try environment variables
    for (var envKey in process.env) {
      var key = envKey.toLowerCase();

      // only accept keys prefixed with the prefix
      if (key.indexOf(prefix.toLowerCase()) !== 0) {
        continue;
      }

      var val = BaseRegistry.normalizeConfigOption(process.env[envKey]);

      // remove config prefix
      key = (0, (_misc || _load_misc()).removePrefix)(key, prefix.toLowerCase());

      // replace dunders with dots
      key = key.replace(/__/g, '.');

      // replace underscores with dashes ignoring keys that start with an underscore
      key = key.replace(/([^_])_/g, '$1-');

      // set it via a path
      objectPath.set(this.config, key, val);
    }
  };

  return BaseRegistry;
}();

exports.default = BaseRegistry;

/***/ 
