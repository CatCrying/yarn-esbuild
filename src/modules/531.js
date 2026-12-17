// yarn@1.22.22 lib/cli.js - webpack module 531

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

var _baseResolver;

function _load_baseResolver() {
  return _baseResolver = _interopRequireDefault(require("./118.js"));
}

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var RegistryResolver = function (_BaseResolver) {
  (0, (_inherits2 || _load_inherits()).default)(RegistryResolver, _BaseResolver);

  function RegistryResolver(request, name, range) {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, RegistryResolver);

    var _this = (0, (_possibleConstructorReturn2 || _load_possibleConstructorReturn()).default)(this, _BaseResolver.call(this, request, `${name}@${range}`));

    _this.name = name;
    _this.range = range;

    _this.registryConfig = request.config.registries[_this.constructor.registry].config;
    return _this;
  }

  return RegistryResolver;
}((_baseResolver || _load_baseResolver()).default);

exports.default = RegistryResolver;

/***/ 
