// yarn@1.22.22 lib/cli.js - webpack module 525

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});

var _asyncToGenerator2;

function _load_asyncToGenerator() {
  return _asyncToGenerator2 = _interopRequireDefault(require("./2.js"));
}

var _promise;

function _load_promise() {
  return _promise = _interopRequireDefault(require("./7.js"));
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

var _baseReporter;

function _load_baseReporter() {
  return _baseReporter = _interopRequireDefault(require("./98.js"));
}

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

/* eslint no-unused-vars: 0 */

var NoopReporter = function (_BaseReporter) {
  (0, (_inherits2 || _load_inherits()).default)(NoopReporter, _BaseReporter);

  function NoopReporter() {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, NoopReporter);
    return (0, (_possibleConstructorReturn2 || _load_possibleConstructorReturn()).default)(this, _BaseReporter.apply(this, arguments));
  }

  NoopReporter.prototype.lang = function lang(key) {
    return 'do nothing';
  };

  NoopReporter.prototype.verbose = function verbose(msg) {};

  NoopReporter.prototype.verboseInspect = function verboseInspect(val) {};

  NoopReporter.prototype.initPeakMemoryCounter = function initPeakMemoryCounter() {};

  NoopReporter.prototype.checkPeakMemory = function checkPeakMemory() {};

  NoopReporter.prototype.close = function close() {};

  NoopReporter.prototype.getTotalTime = function getTotalTime() {
    return 0;
  };

  NoopReporter.prototype.list = function list(key, items, hints) {};

  NoopReporter.prototype.tree = function tree(key, obj) {};

  NoopReporter.prototype.step = function step(current, total, message, emoji) {};

  NoopReporter.prototype.error = function error(message) {};

  NoopReporter.prototype.info = function info(message) {};

  NoopReporter.prototype.warn = function warn(message) {};

  NoopReporter.prototype.success = function success(message) {};

  NoopReporter.prototype.log = function log(message) {};

  NoopReporter.prototype.command = function command(_command) {};

  NoopReporter.prototype.inspect = function inspect(value) {};

  NoopReporter.prototype.header = function header(command, pkg) {};

  NoopReporter.prototype.footer = function footer(showPeakMemory) {};

  NoopReporter.prototype.table = function table(head, body) {};

  NoopReporter.prototype.activity = function activity() {
    return {
      tick(name) {},
      end() {}
    };
  };

  NoopReporter.prototype.activitySet = function activitySet(total, workers) {
    return {
      spinners: Array(workers).fill({
        clear() {},
        setPrefix() {},
        tick() {},
        end() {}
      }),
      end() {}
    };
  };

  NoopReporter.prototype.question = function question(_question) {
    var options = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};

    return (_promise || _load_promise()).default.reject(new Error('Not implemented'));
  };

  NoopReporter.prototype.questionAffirm = function () {
    var _ref = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (question) {
      yield this.question(question);
      return false;
    });

    function questionAffirm(_x2) {
      return _ref.apply(this, arguments);
    }

    return questionAffirm;
  }();

  NoopReporter.prototype.select = function select(header, question, options) {
    return (_promise || _load_promise()).default.reject(new Error('Not implemented'));
  };

  NoopReporter.prototype.progress = function progress(total) {
    return function () {};
  };

  NoopReporter.prototype.disableProgress = function disableProgress() {
    this.noProgress = true;
  };

  NoopReporter.prototype.prompt = function prompt(message, choices) {
    var options = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : {};

    return (_promise || _load_promise()).default.reject(new Error('Not implemented'));
  };

  return NoopReporter;
}((_baseReporter || _load_baseReporter()).default);

exports.default = NoopReporter;

/***/ 
