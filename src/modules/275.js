// yarn@1.22.22 lib/cli.js - webpack module 275

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});

var _set;

function _load_set() {
  return _set = _interopRequireDefault(require("./16.js"));
}

exports.boolify = boolify;
exports.boolifyWithDefault = boolifyWithDefault;

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var FALSY_STRINGS = new (_set || _load_set()).default(['0', 'false']);

function boolify(val) {
  return !FALSY_STRINGS.has(val.toString().toLowerCase());
}

function boolifyWithDefault(val, defaultResult) {
  return val === '' || val === null || val === undefined ? defaultResult : boolify(val);
}

/***/ 
