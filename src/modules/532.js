// yarn@1.22.22 lib/cli.js - webpack module 532

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});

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

var _npmResolver;

function _load_npmResolver() {
  return _npmResolver = _interopRequireDefault(require("./204.js"));
}

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var YarnResolver = function (_NpmResolver) {
  (0, (_inherits2 || _load_inherits()).default)(YarnResolver, _NpmResolver);

  function YarnResolver() {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, YarnResolver);
    return (0, (_possibleConstructorReturn2 || _load_possibleConstructorReturn()).default)(this, _NpmResolver.apply(this, arguments));
  }

  return YarnResolver;
}((_npmResolver || _load_npmResolver()).default);

exports.default = YarnResolver;

/***/ 
