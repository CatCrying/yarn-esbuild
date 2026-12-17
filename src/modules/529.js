// yarn@1.22.22 lib/cli.js - webpack module 529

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

var _errors;

function _load_errors() {
  return _errors = require("./6.js");
}

var _exoticResolver;

function _load_exoticResolver() {
  return _exoticResolver = _interopRequireDefault(require("./85.js"));
}

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var RegistryResolver = function (_ExoticResolver) {
  (0, (_inherits2 || _load_inherits()).default)(RegistryResolver, _ExoticResolver);

  function RegistryResolver(request, fragment) {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, RegistryResolver);

    var _this = (0, (_possibleConstructorReturn2 || _load_possibleConstructorReturn()).default)(this, _ExoticResolver.call(this, request, fragment));

    var match = fragment.match(/^(\S+):(@?.*?)(@(.*?)|)$/);
    if (match) {
      _this.range = match[4] || 'latest';
      _this.name = match[2];
    } else {
      throw new (_errors || _load_errors()).MessageError(_this.reporter.lang('invalidFragment', fragment));
    }

    // $FlowFixMe
    _this.registry = _this.constructor.protocol;
    return _this;
  }

  RegistryResolver.prototype.resolve = function resolve() {
    return this.fork(this.constructor.factory, false, this.name, this.range);
  };

  return RegistryResolver;
}((_exoticResolver || _load_exoticResolver()).default);

exports.default = RegistryResolver;

/***/ 
