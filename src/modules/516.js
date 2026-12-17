// yarn@1.22.22 lib/cli.js - webpack module 516

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});

var _stringify;

function _load_stringify() {
  return _stringify = _interopRequireDefault(require("./37.js"));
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

var _jsonReporter;

function _load_jsonReporter() {
  return _jsonReporter = _interopRequireDefault(require("./200.js"));
}

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var BufferReporter = function (_JSONReporter) {
  (0, (_inherits2 || _load_inherits()).default)(BufferReporter, _JSONReporter);

  function BufferReporter(opts) {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, BufferReporter);

    var _this = (0, (_possibleConstructorReturn2 || _load_possibleConstructorReturn()).default)(this, _JSONReporter.call(this, opts));

    _this._buffer = [];
    return _this;
  }

  BufferReporter.prototype._dump = function _dump(type, data, error) {
    this._buffer.push({
      type,
      data,
      error: !!error
    });
  };

  BufferReporter.prototype.getBuffer = function getBuffer() {
    return this._buffer;
  };

  BufferReporter.prototype.getBufferText = function getBufferText() {
    return this._buffer.map(function (_ref) {
      var data = _ref.data;
      return typeof data === 'string' ? data : (0, (_stringify || _load_stringify()).default)(data);
    }).join('');
  };

  BufferReporter.prototype.getBufferJson = function getBufferJson() {
    return JSON.parse(this.getBufferText());
  };

  return BufferReporter;
}((_jsonReporter || _load_jsonReporter()).default);

exports.default = BufferReporter;

/***/ 
