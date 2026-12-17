// yarn@1.22.22 lib/cli.js - webpack module 158

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.HashStream = undefined;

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

exports.hash = hash;

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var crypto = require("crypto");
var stream = require("stream");

function hash(content) {
  var type = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 'md5';

  return crypto.createHash(type).update(content).digest('hex');
}

var HashStream = exports.HashStream = function (_stream$Transform) {
  (0, (_inherits2 || _load_inherits()).default)(HashStream, _stream$Transform);

  function HashStream(options) {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, HashStream);

    var _this = (0, (_possibleConstructorReturn2 || _load_possibleConstructorReturn()).default)(this, _stream$Transform.call(this, options));

    _this._hash = crypto.createHash('sha1');
    _this._updated = false;
    return _this;
  }

  HashStream.prototype._transform = function _transform(chunk, encoding, callback) {
    this._updated = true;
    this._hash.update(chunk);
    callback(null, chunk);
  };

  HashStream.prototype.getHash = function getHash() {
    return this._hash.digest('hex');
  };

  HashStream.prototype.test = function test(sum) {
    return this._updated && sum === this.getHash();
  };

  return HashStream;
}(stream.Transform);

/***/ 
