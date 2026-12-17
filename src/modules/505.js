// yarn@1.22.22 lib/cli.js - webpack module 505

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});

var _asyncToGenerator2;

function _load_asyncToGenerator() {
  return _asyncToGenerator2 = _interopRequireDefault(require("./2.js"));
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

var _baseFetcher;

function _load_baseFetcher() {
  return _baseFetcher = _interopRequireDefault(require("./156.js"));
}

var _fs;

function _load_fs() {
  return _fs = _interopRequireWildcard(require("./8.js"));
}

function _interopRequireWildcard(obj) { if (obj && obj.__esModule) { return obj; } else { var newObj = {}; if (obj != null) { for (var key in obj) { if (Object.prototype.hasOwnProperty.call(obj, key)) newObj[key] = obj[key]; } } newObj.default = obj; return newObj; } }

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var CopyFetcher = function (_BaseFetcher) {
  (0, (_inherits2 || _load_inherits()).default)(CopyFetcher, _BaseFetcher);

  function CopyFetcher() {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, CopyFetcher);
    return (0, (_possibleConstructorReturn2 || _load_possibleConstructorReturn()).default)(this, _BaseFetcher.apply(this, arguments));
  }

  CopyFetcher.prototype._fetch = function () {
    var _ref = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* () {
      yield (_fs || _load_fs()).copy(this.reference, this.dest, this.reporter);
      return {
        hash: this.hash || '',
        resolved: null
      };
    });

    function _fetch() {
      return _ref.apply(this, arguments);
    }

    return _fetch;
  }();

  return CopyFetcher;
}((_baseFetcher || _load_baseFetcher()).default);

exports.default = CopyFetcher;

/***/ 
