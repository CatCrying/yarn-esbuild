// yarn@1.22.22 lib/cli.js - webpack module 201

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.shouldUpdateLockfile = undefined;

var _set;

function _load_set() {
  return _set = _interopRequireDefault(require("./16.js"));
}

var _classCallCheck2;

function _load_classCallCheck() {
  return _classCallCheck2 = _interopRequireDefault(require("./3.js"));
}

var _semver;

function _load_semver() {
  return _semver = _interopRequireDefault(require("./27.js"));
}

var _minimatch;

function _load_minimatch() {
  return _minimatch = _interopRequireDefault(require("./170.js"));
}

var _map;

function _load_map() {
  return _map = _interopRequireDefault(require("./51.js"));
}

var _normalizePattern2;

function _load_normalizePattern() {
  return _normalizePattern2 = require("./52.js");
}

var _parsePackagePath;

function _load_parsePackagePath() {
  return _parsePackagePath = _interopRequireDefault(require("./313.js"));
}

var _parsePackagePath2;

function _load_parsePackagePath2() {
  return _parsePackagePath2 = require("./313.js");
}

var _resolvers;

function _load_resolvers() {
  return _resolvers = require("./75.js");
}

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var DIRECTORY_SEPARATOR = '/';
var GLOBAL_NESTED_DEP_PATTERN = '**/';

var ResolutionMap = function () {
  function ResolutionMap(config) {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, ResolutionMap);

    this.resolutionsByPackage = (0, (_map || _load_map()).default)();
    this.config = config;
    this.reporter = config.reporter;
    this.delayQueue = new (_set || _load_set()).default();
  }

  ResolutionMap.prototype.init = function init() {
    var resolutions = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {};

    for (var _globPattern in resolutions) {
      var info = this.parsePatternInfo(_globPattern, resolutions[_globPattern]);

      if (info) {
        var resolution = this.resolutionsByPackage[info.name] || [];
        this.resolutionsByPackage[info.name] = [].concat(resolution, [info]);
      }
    }
  };

  ResolutionMap.prototype.addToDelayQueue = function addToDelayQueue(req) {
    this.delayQueue.add(req);
  };

  ResolutionMap.prototype.parsePatternInfo = function parsePatternInfo(globPattern, range) {
    if (!(0, (_parsePackagePath2 || _load_parsePackagePath2()).isValidPackagePath)(globPattern)) {
      this.reporter.warn(this.reporter.lang('invalidResolutionName', globPattern));
      return null;
    }

    var directories = (0, (_parsePackagePath || _load_parsePackagePath()).default)(globPattern);
    var name = directories.pop();

    if (!(_semver || _load_semver()).default.validRange(range) && !(0, (_resolvers || _load_resolvers()).getExoticResolver)(range)) {
      this.reporter.warn(this.reporter.lang('invalidResolutionVersion', range));
      return null;
    }

    // For legacy support of resolutions, replace `name` with `**/name`
    if (name === globPattern) {
      globPattern = `${GLOBAL_NESTED_DEP_PATTERN}${name}`;
    }

    return {
      name,
      range,
      globPattern,
      pattern: `${name}@${range}`
    };
  };

  ResolutionMap.prototype.find = function find(reqPattern, parentNames) {
    var _normalizePattern = (0, (_normalizePattern2 || _load_normalizePattern()).normalizePattern)(reqPattern),
        name = _normalizePattern.name,
        reqRange = _normalizePattern.range;

    var resolutions = this.resolutionsByPackage[name];

    if (!resolutions) {
      return '';
    }

    var modulePath = [].concat(parentNames, [name]).join(DIRECTORY_SEPARATOR);

    var _ref = resolutions.find(function (_ref2) {
      var globPattern = _ref2.globPattern;
      return (0, (_minimatch || _load_minimatch()).default)(modulePath, globPattern);
    }) || {},
        pattern = _ref.pattern,
        range = _ref.range;

    if (pattern) {
      if ((_semver || _load_semver()).default.validRange(reqRange) && (_semver || _load_semver()).default.valid(range) && !(_semver || _load_semver()).default.satisfies(range, reqRange)) {
        this.reporter.warn(this.reporter.lang('incompatibleResolutionVersion', pattern, reqPattern));
      }
    }

    return pattern;
  };

  return ResolutionMap;
}();

exports.default = ResolutionMap;
var shouldUpdateLockfile = exports.shouldUpdateLockfile = function shouldUpdateLockfile(lockfileEntry, resolutionEntry) {
  if (!lockfileEntry || !resolutionEntry) {
    return false;
  }

  return lockfileEntry.resolved !== resolutionEntry.remote.resolved;
};

/***/ 
