// yarn@1.22.22 lib/cli.js - webpack module 511

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});

var _promise;

function _load_promise() {
  return _promise = _interopRequireDefault(require("./7.js"));
}

var _classCallCheck2;

function _load_classCallCheck() {
  return _classCallCheck2 = _interopRequireDefault(require("./3.js"));
}

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var semver = require("./27.js");

// This isn't really a "proper" constraint resolver. We just return the highest semver
// version in the versions passed that satisfies the input range. This vastly reduces
// the complexity and is very efficient for package resolution.

var PackageConstraintResolver = function () {
  function PackageConstraintResolver(config, reporter) {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, PackageConstraintResolver);

    this.reporter = reporter;
    this.config = config;
  }

  PackageConstraintResolver.prototype.reduce = function reduce(versions, range) {
    if (range === 'latest') {
      // Usually versions are already ordered and the last one is the latest
      return (_promise || _load_promise()).default.resolve(versions[versions.length - 1]);
    } else {
      return (_promise || _load_promise()).default.resolve(semver.maxSatisfying(versions, range, this.config.looseSemver));
    }
  };

  return PackageConstraintResolver;
}();

exports.default = PackageConstraintResolver;

/***/ 
