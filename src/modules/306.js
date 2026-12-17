// yarn@1.22.22 lib/cli.js - webpack module 306

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});

exports.default = function (from, to) {
  var validFrom = (_semver || _load_semver()).default.valid(from);
  var validTo = (_semver || _load_semver()).default.valid(to);
  var versionBump = 'unknown';
  if (validFrom && validTo) {
    versionBump = (0, (_semver2 || _load_semver2()).diffWithUnstable)(validFrom, validTo) || 'unchanged';
  }
  return (_constants || _load_constants()).VERSION_COLOR_SCHEME[versionBump];
};

var _semver;

function _load_semver() {
  return _semver = _interopRequireDefault(require("./27.js"));
}

var _semver2;

function _load_semver2() {
  return _semver2 = require("./160.js");
}

var _constants;

function _load_constants() {
  return _constants = require("./13.js");
}

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

/***/ 
