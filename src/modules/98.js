// yarn@1.22.22 lib/cli.js - webpack module 98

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

var _stringify;

function _load_stringify() {
  return _stringify = _interopRequireDefault(require("./37.js"));
}

exports.stringifyLangArgs = stringifyLangArgs;

var _format;

function _load_format() {
  return _format = require("./522.js");
}

var _index;

function _load_index() {
  return _index = _interopRequireWildcard(require("./524.js"));
}

var _isCi;

function _load_isCi() {
  return _isCi = _interopRequireDefault(require("./365.js"));
}

var _os;

function _load_os() {
  return _os = _interopRequireDefault(require("os"));
}

function _interopRequireWildcard(obj) { if (obj && obj.__esModule) { return obj; } else { var newObj = {}; if (obj != null) { for (var key in obj) { if (Object.prototype.hasOwnProperty.call(obj, key)) newObj[key] = obj[key]; } } newObj.default = obj; return newObj; } }

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

/* eslint no-unused-vars: 0 */

var util = require("util");
var EventEmitter = require("events").EventEmitter;

function stringifyLangArgs(args) {
  return args.map(function (val) {
    if (val != null && val.inspect) {
      return val.inspect();
    } else {
      try {
        var str = (0, (_stringify || _load_stringify()).default)(val) || val + '';
        // should match all literal line breaks and
        // "u001b" that follow an odd number of backslashes and convert them to ESC
        // we do this because the JSON.stringify process has escaped these characters
        return str.replace(/((?:^|[^\\])(?:\\{2})*)\\u001[bB]/g, '$1\u001b').replace(/[\\]r[\\]n|([\\])?[\\]n/g, function (match, precededBacklash) {
          // precededBacklash not null when "\n" is preceded by a backlash ("\\n")
          // match will be "\\n" and we don't replace it with os.EOL
          return precededBacklash ? match : (_os || _load_os()).default.EOL;
        });
      } catch (e) {
        return util.inspect(val);
      }
    }
  });
}

var BaseReporter = function () {
  function BaseReporter() {
    var opts = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {};
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, BaseReporter);

    var lang = 'en';
    this.language = lang;

    this.stdout = opts.stdout || process.stdout;
    this.stderr = opts.stderr || process.stderr;
    this.stdin = opts.stdin || this._getStandardInput();
    this.emoji = !!opts.emoji;
    this.nonInteractive = !!opts.nonInteractive;
    this.noProgress = !!opts.noProgress || (_isCi || _load_isCi()).default;
    this.isVerbose = !!opts.verbose;

    // $FlowFixMe: this is valid!
    this.isTTY = this.stdout.isTTY;

    this.peakMemory = 0;
    this.startTime = Date.now();
    this.format = (_format || _load_format()).defaultFormatter;
  }

  BaseReporter.prototype.lang = function lang(key) {
    var msg = (_index || _load_index())[this.language][key] || (_index || _load_index()).en[key];
    if (!msg) {
      throw new ReferenceError(`No message defined for language key ${key}`);
    }

    // stringify args

    for (var _len = arguments.length, args = Array(_len > 1 ? _len - 1 : 0), _key = 1; _key < _len; _key++) {
      args[_key - 1] = arguments[_key];
    }

    var stringifiedArgs = stringifyLangArgs(args);

    // replace $0 placeholders with args
    return msg.replace(/\$(\d+)/g, function (str, i) {
      return stringifiedArgs[i];
    });
  };

  /**
   * `stringifyLangArgs` run `JSON.stringify` on strings too causing
   * them to appear quoted. This marks them as "raw" and prevents
   * the quoting and escaping
   */


  BaseReporter.prototype.rawText = function rawText(str) {
    return {
      inspect() {
        return str;
      }
    };
  };

  BaseReporter.prototype.verbose = function verbose(msg) {
    if (this.isVerbose) {
      this._verbose(msg);
    }
  };

  BaseReporter.prototype.verboseInspect = function verboseInspect(val) {
    if (this.isVerbose) {
      this._verboseInspect(val);
    }
  };

  BaseReporter.prototype._verbose = function _verbose(msg) {};

  BaseReporter.prototype._verboseInspect = function _verboseInspect(val) {};

  BaseReporter.prototype._getStandardInput = function _getStandardInput() {
    var standardInput = void 0;

    // Accessing stdin in a win32 headless process (e.g., Visual Studio) may throw an exception.
    try {
      standardInput = process.stdin;
    } catch (e) {
      console.warn(e.message);
      delete process.stdin;
      // $FlowFixMe: this is valid!
      process.stdin = new EventEmitter();
      standardInput = process.stdin;
    }

    return standardInput;
  };

  BaseReporter.prototype.initPeakMemoryCounter = function initPeakMemoryCounter() {
    var _this = this;

    this.checkPeakMemory();
    this.peakMemoryInterval = setInterval(function () {
      _this.checkPeakMemory();
    }, 1000);
    // $FlowFixMe: Node's setInterval returns a Timeout, not a Number
    this.peakMemoryInterval.unref();
  };

  BaseReporter.prototype.checkPeakMemory = function checkPeakMemory() {
    var _process$memoryUsage = process.memoryUsage(),
        heapTotal = _process$memoryUsage.heapTotal;

    if (heapTotal > this.peakMemory) {
      this.peakMemory = heapTotal;
    }
  };

  BaseReporter.prototype.close = function close() {
    if (this.peakMemoryInterval) {
      clearInterval(this.peakMemoryInterval);
      this.peakMemoryInterval = null;
    }
  };

  BaseReporter.prototype.getTotalTime = function getTotalTime() {
    return Date.now() - this.startTime;
  };

  // TODO


  BaseReporter.prototype.list = function list(key, items, hints) {};

  // Outputs basic tree structure to console


  BaseReporter.prototype.tree = function tree(key, obj) {
    var _ref = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : {},
        _ref$force = _ref.force,
        force = _ref$force === undefined ? false : _ref$force;
  };

  // called whenever we begin a step in the CLI.


  BaseReporter.prototype.step = function step(current, total, message, emoji) {};

  // a error message has been triggered. this however does not always meant an abrupt
  // program end.


  BaseReporter.prototype.error = function error(message) {};

  // an info message has been triggered. this provides things like stats and diagnostics.


  BaseReporter.prototype.info = function info(message) {};

  // a warning message has been triggered.


  BaseReporter.prototype.warn = function warn(message) {};

  // a success message has been triggered.


  BaseReporter.prototype.success = function success(message) {};

  // a simple log message
  // TODO: rethink the {force} parameter. In the meantime, please don't use it (cf comments in #4143).


  BaseReporter.prototype.log = function log(message) {
    var _ref2 = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {},
        _ref2$force = _ref2.force,
        force = _ref2$force === undefined ? false : _ref2$force;
  };

  // a shell command has been executed


  BaseReporter.prototype.command = function command(_command) {};

  // inspect and pretty-print any value


  BaseReporter.prototype.inspect = function inspect(value) {};

  // the screen shown at the very start of the CLI


  BaseReporter.prototype.header = function header(command, pkg) {};

  // the screen shown at the very end of the CLI


  BaseReporter.prototype.footer = function footer(showPeakMemory) {};

  // a table structure


  BaseReporter.prototype.table = function table(head, body) {};

  // security audit action to resolve advisories


  BaseReporter.prototype.auditAction = function auditAction(recommendation) {};

  // security audit requires manual review


  BaseReporter.prototype.auditManualReview = function auditManualReview() {};

  // security audit advisory


  BaseReporter.prototype.auditAdvisory = function auditAdvisory(resolution, _auditAdvisory) {};

  // summary for security audit report


  BaseReporter.prototype.auditSummary = function auditSummary(auditMetadata) {};

  // render an activity spinner and return a function that will trigger an update


  BaseReporter.prototype.activity = function activity() {
    return {
      tick(name) {},
      end() {}
    };
  };

  //


  BaseReporter.prototype.activitySet = function activitySet(total, workers) {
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

  //


  BaseReporter.prototype.question = function question(_question) {
    var options = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};

    return (_promise || _load_promise()).default.reject(new Error('Not implemented'));
  };

  //


  BaseReporter.prototype.questionAffirm = function () {
    var _ref3 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (question) {
      var condition = true; // trick eslint
      if (this.nonInteractive) {
        return true;
      }

      while (condition) {
        var answer = yield this.question(question);
        answer = answer.toLowerCase();

        if (answer === 'y' || answer === 'yes') {
          return true;
        }
        if (answer === 'n' || answer === 'no') {
          return false;
        }

        this.error('Invalid answer for question');
      }

      return false;
    });

    function questionAffirm(_x5) {
      return _ref3.apply(this, arguments);
    }

    return questionAffirm;
  }();

  // prompt the user to select an option from an array


  BaseReporter.prototype.select = function select(header, question, options) {
    return (_promise || _load_promise()).default.reject(new Error('Not implemented'));
  };

  // render a progress bar and return a function which when called will trigger an update


  BaseReporter.prototype.progress = function progress(total) {
    return function () {};
  };

  // utility function to disable progress bar


  BaseReporter.prototype.disableProgress = function disableProgress() {
    this.noProgress = true;
  };

  //


  BaseReporter.prototype.prompt = function prompt(message, choices) {
    var options = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : {};

    return (_promise || _load_promise()).default.reject(new Error('Not implemented'));
  };

  return BaseReporter;
}();

exports.default = BaseReporter;

/***/ 
