// yarn@1.22.22 lib/cli.js - webpack module 521

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});

var _assign;

function _load_assign() {
  return _assign = _interopRequireDefault(require("./23.js"));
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

var _require = require("events"),
    EventEmitter = _require.EventEmitter;

var EventReporter = function (_JSONReporter) {
  (0, (_inherits2 || _load_inherits()).default)(EventReporter, _JSONReporter);

  function EventReporter(opts) {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, EventReporter);

    // $FlowFixMe: looks like a flow bug
    var _this = (0, (_possibleConstructorReturn2 || _load_possibleConstructorReturn()).default)(this, _JSONReporter.call(this, opts));

    EventEmitter.call(_this);
    return _this;
  }

  EventReporter.prototype._dump = function _dump(type, data) {
    this.emit(type, data);
  };

  return EventReporter;
}((_jsonReporter || _load_jsonReporter()).default);

exports.default = EventReporter;


(0, (_assign || _load_assign()).default)(EventReporter.prototype, EventEmitter.prototype);

/***/ 
