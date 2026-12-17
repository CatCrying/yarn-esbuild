// yarn@1.22.22 lib/cli.js - webpack module 200

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});

var _extends2;

function _load_extends() {
  return _extends2 = _interopRequireDefault(require("./24.js"));
}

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

var _baseReporter;

function _load_baseReporter() {
  return _baseReporter = _interopRequireDefault(require("./98.js"));
}

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var JSONReporter = function (_BaseReporter) {
  (0, (_inherits2 || _load_inherits()).default)(JSONReporter, _BaseReporter);

  function JSONReporter(opts) {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, JSONReporter);

    var _this = (0, (_possibleConstructorReturn2 || _load_possibleConstructorReturn()).default)(this, _BaseReporter.call(this, opts));

    _this._activityId = 0;
    _this._progressId = 0;
    return _this;
  }

  JSONReporter.prototype._dump = function _dump(type, data, error) {
    var stdout = this.stdout;
    if (error) {
      stdout = this.stderr;
    }
    stdout.write(`${(0, (_stringify || _load_stringify()).default)({ type, data })}\n`);
  };

  JSONReporter.prototype._verbose = function _verbose(msg) {
    this._dump('verbose', msg);
  };

  JSONReporter.prototype.list = function list(type, items, hints) {
    this._dump('list', { type, items, hints });
  };

  JSONReporter.prototype.tree = function tree(type, trees) {
    this._dump('tree', { type, trees });
  };

  JSONReporter.prototype.step = function step(current, total, message) {
    this._dump('step', { message, current, total });
  };

  JSONReporter.prototype.inspect = function inspect(value) {
    this._dump('inspect', value);
  };

  JSONReporter.prototype.footer = function footer(showPeakMemory) {
    this._dump('finished', this.getTotalTime());
  };

  JSONReporter.prototype.log = function log(msg) {
    this._dump('log', msg);
  };

  JSONReporter.prototype.command = function command(msg) {
    this._dump('command', msg);
  };

  JSONReporter.prototype.table = function table(head, body) {
    this._dump('table', { head, body });
  };

  JSONReporter.prototype.success = function success(msg) {
    this._dump('success', msg);
  };

  JSONReporter.prototype.error = function error(msg) {
    this._dump('error', msg, true);
  };

  JSONReporter.prototype.warn = function warn(msg) {
    this._dump('warning', msg, true);
  };

  JSONReporter.prototype.info = function info(msg) {
    this._dump('info', msg);
  };

  JSONReporter.prototype.activitySet = function activitySet(total, workers) {
    var _this2 = this;

    if (!this.isTTY || this.noProgress) {
      return _BaseReporter.prototype.activitySet.call(this, total, workers);
    }

    var id = this._activityId++;
    this._dump('activitySetStart', { id, total, workers });

    var spinners = [];

    var _loop = function _loop(i) {
      var current = 0;
      var header = '';

      spinners.push({
        clear() {},
        setPrefix(_current, _header) {
          current = _current;
          header = _header;
        },
        tick: function tick(msg) {
          _this2._dump('activitySetTick', {
            id,
            header,
            current,
            worker: i,
            message: msg
          });
        },
        end() {}
      });
    };

    for (var i = 0; i < workers; i++) {
      _loop(i);
    }

    return {
      spinners,
      end: function end() {
        _this2._dump('activitySetEnd', { id });
      }
    };
  };

  JSONReporter.prototype.activity = function activity() {
    return this._activity({});
  };

  JSONReporter.prototype._activity = function _activity(data) {
    var _this3 = this;

    if (!this.isTTY || this.noProgress) {
      return {
        tick() {},
        end() {}
      };
    }

    var id = this._activityId++;
    this._dump('activityStart', (0, (_extends2 || _load_extends()).default)({ id }, data));

    return {
      tick: function tick(name) {
        _this3._dump('activityTick', { id, name });
      },

      end: function end() {
        _this3._dump('activityEnd', { id });
      }
    };
  };

  JSONReporter.prototype.progress = function progress(total) {
    var _this4 = this;

    if (this.noProgress) {
      return function () {
        // noop
      };
    }

    var id = this._progressId++;
    var current = 0;
    this._dump('progressStart', { id, total });

    return function () {
      current++;
      _this4._dump('progressTick', { id, current });

      if (current === total) {
        _this4._dump('progressFinish', { id });
      }
    };
  };

  JSONReporter.prototype.auditAction = function auditAction(recommendation) {
    this._dump('auditAction', recommendation);
  };

  JSONReporter.prototype.auditAdvisory = function auditAdvisory(resolution, _auditAdvisory) {
    this._dump('auditAdvisory', { resolution, advisory: _auditAdvisory });
  };

  JSONReporter.prototype.auditSummary = function auditSummary(auditMetadata) {
    this._dump('auditSummary', auditMetadata);
  };

  return JSONReporter;
}((_baseReporter || _load_baseReporter()).default);

exports.default = JSONReporter;

/***/ 
