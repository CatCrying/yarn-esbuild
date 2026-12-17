// yarn@1.22.22 lib/cli.js - webpack module 517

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

var _getIterator2;

function _load_getIterator() {
  return _getIterator2 = _interopRequireDefault(require("./4.js"));
}

var _set;

function _load_set() {
  return _set = _interopRequireDefault(require("./16.js"));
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

var _progressBar;

function _load_progressBar() {
  return _progressBar = _interopRequireDefault(require("./519.js"));
}

var _spinnerProgress;

function _load_spinnerProgress() {
  return _spinnerProgress = _interopRequireDefault(require("./520.js"));
}

var _util;

function _load_util() {
  return _util = require("./199.js");
}

var _misc;

function _load_misc() {
  return _misc = require("./28.js");
}

var _treeHelper;

function _load_treeHelper() {
  return _treeHelper = require("./518.js");
}

var _inquirer;

function _load_inquirer() {
  return _inquirer = _interopRequireDefault(require("./193.js"));
}

var _cliTable;

function _load_cliTable() {
  return _cliTable = _interopRequireDefault(require("./568.js"));
}

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var _require = require("util"),
    _inspect = _require.inspect;

var readline = require("readline");
var chalk = require("./33.js");
var stripAnsi = require("./270.js");
var read = require("./862.js");
var tty = require("tty");

var AUDIT_COL_WIDTHS = [15, 62];

var auditSeverityColors = {
  info: chalk.bold,
  low: chalk.bold,
  moderate: chalk.yellow,
  high: chalk.red,
  critical: chalk.bgRed
};

// fixes bold on windows
if (process.platform === 'win32' && !(process.env.TERM && /^xterm/i.test(process.env.TERM))) {
  chalk.bold._styles[0].close += '\u001b[m';
}

var ConsoleReporter = function (_BaseReporter) {
  (0, (_inherits2 || _load_inherits()).default)(ConsoleReporter, _BaseReporter);

  function ConsoleReporter(opts) {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, ConsoleReporter);

    var _this = (0, (_possibleConstructorReturn2 || _load_possibleConstructorReturn()).default)(this, _BaseReporter.call(this, opts));

    _this._lastCategorySize = 0;
    _this._spinners = new (_set || _load_set()).default();
    _this.format = chalk;
    _this.format.stripColor = stripAnsi;
    _this.isSilent = !!opts.isSilent;
    return _this;
  }

  ConsoleReporter.prototype._prependEmoji = function _prependEmoji(msg, emoji) {
    if (this.emoji && emoji && this.isTTY) {
      msg = `${emoji}  ${msg}`;
    }
    return msg;
  };

  ConsoleReporter.prototype._logCategory = function _logCategory(category, color, msg) {
    this._lastCategorySize = category.length;
    this._log(`${this.format[color](category)} ${msg}`);
  };

  ConsoleReporter.prototype._verbose = function _verbose(msg) {
    this._logCategory('verbose', 'grey', `${process.uptime()} ${msg}`);
  };

  ConsoleReporter.prototype._verboseInspect = function _verboseInspect(obj) {
    this.inspect(obj);
  };

  ConsoleReporter.prototype.close = function close() {
    for (var _iterator = this._spinners, _isArray = Array.isArray(_iterator), _i = 0, _iterator = _isArray ? _iterator : (0, (_getIterator2 || _load_getIterator()).default)(_iterator);;) {
      var _ref;

      if (_isArray) {
        if (_i >= _iterator.length) break;
        _ref = _iterator[_i++];
      } else {
        _i = _iterator.next();
        if (_i.done) break;
        _ref = _i.value;
      }

      var spinner = _ref;

      spinner.stop();
    }
    this._spinners.clear();
    this.stopProgress();
    _BaseReporter.prototype.close.call(this);
  };

  ConsoleReporter.prototype.table = function table(head, body) {
    var _this2 = this;

    //
    head = head.map(function (field) {
      return _this2.format.underline(field);
    });

    //
    var rows = [head].concat(body);

    // get column widths
    var cols = [];

    var _loop = function _loop(i) {
      var widths = rows.map(function (row) {
        return _this2.format.stripColor(row[i]).length;
      });
      cols[i] = Math.max.apply(Math, widths);
    };

    for (var i = 0; i < head.length; i++) {
      _loop(i);
    }

    //
    var builtRows = rows.map(function (row) {
      for (var i = 0; i < row.length; i++) {
        var field = row[i];
        var padding = cols[i] - _this2.format.stripColor(field).length;

        row[i] = field + ' '.repeat(padding);
      }
      return row.join(' ');
    });

    this.log(builtRows.join('\n'));
  };

  ConsoleReporter.prototype.step = function step(current, total, msg, emoji) {
    msg = this._prependEmoji(msg, emoji);

    if (msg.endsWith('?')) {
      msg = `${(0, (_misc || _load_misc()).removeSuffix)(msg, '?')}...?`;
    } else {
      msg += '...';
    }

    this.log(`${this.format.dim(`[${current}/${total}]`)} ${msg}`);
  };

  ConsoleReporter.prototype.inspect = function inspect(value) {
    if (typeof value !== 'number' && typeof value !== 'string') {
      value = _inspect(value, {
        breakLength: 0,
        colors: this.isTTY,
        depth: null,
        maxArrayLength: null
      });
    }

    this.log(String(value), { force: true });
  };

  ConsoleReporter.prototype.list = function list(key, items, hints) {
    var gutterWidth = (this._lastCategorySize || 2) - 1;

    if (hints) {
      for (var _iterator2 = items, _isArray2 = Array.isArray(_iterator2), _i2 = 0, _iterator2 = _isArray2 ? _iterator2 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator2);;) {
        var _ref2;

        if (_isArray2) {
          if (_i2 >= _iterator2.length) break;
          _ref2 = _iterator2[_i2++];
        } else {
          _i2 = _iterator2.next();
          if (_i2.done) break;
          _ref2 = _i2.value;
        }

        var item = _ref2;

        this._log(`${' '.repeat(gutterWidth)}- ${this.format.bold(item)}`);
        this._log(`  ${' '.repeat(gutterWidth)} ${hints[item]}`);
      }
    } else {
      for (var _iterator3 = items, _isArray3 = Array.isArray(_iterator3), _i3 = 0, _iterator3 = _isArray3 ? _iterator3 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator3);;) {
        var _ref3;

        if (_isArray3) {
          if (_i3 >= _iterator3.length) break;
          _ref3 = _iterator3[_i3++];
        } else {
          _i3 = _iterator3.next();
          if (_i3.done) break;
          _ref3 = _i3.value;
        }

        var _item = _ref3;

        this._log(`${' '.repeat(gutterWidth)}- ${_item}`);
      }
    }
  };

  ConsoleReporter.prototype.header = function header(command, pkg) {
    this.log(this.format.bold(`${pkg.name} ${command} v${pkg.version}`));
  };

  ConsoleReporter.prototype.footer = function footer(showPeakMemory) {
    this.stopProgress();

    var totalTime = (this.getTotalTime() / 1000).toFixed(2);
    var msg = `Done in ${totalTime}s.`;
    if (showPeakMemory) {
      var peakMemory = (this.peakMemory / 1024 / 1024).toFixed(2);
      msg += ` Peak memory usage ${peakMemory}MB.`;
    }
    this.log(this._prependEmoji(msg, '✨'));
  };

  ConsoleReporter.prototype.log = function log(msg) {
    var _ref4 = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {},
        _ref4$force = _ref4.force,
        force = _ref4$force === undefined ? false : _ref4$force;

    this._lastCategorySize = 0;
    this._log(msg, { force });
  };

  ConsoleReporter.prototype._log = function _log(msg) {
    var _ref5 = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {},
        _ref5$force = _ref5.force,
        force = _ref5$force === undefined ? false : _ref5$force;

    if (this.isSilent && !force) {
      return;
    }
    (0, (_util || _load_util()).clearLine)(this.stdout);
    this.stdout.write(`${msg}\n`);
  };

  ConsoleReporter.prototype.success = function success(msg) {
    this._logCategory('success', 'green', msg);
  };

  ConsoleReporter.prototype.error = function error(msg) {
    (0, (_util || _load_util()).clearLine)(this.stderr);
    this.stderr.write(`${this.format.red('error')} ${msg}\n`);
  };

  ConsoleReporter.prototype.info = function info(msg) {
    this._logCategory('info', 'blue', msg);
  };

  ConsoleReporter.prototype.command = function command(_command) {
    this.log(this.format.dim(`$ ${_command}`));
  };

  ConsoleReporter.prototype.warn = function warn(msg) {
    (0, (_util || _load_util()).clearLine)(this.stderr);
    this.stderr.write(`${this.format.yellow('warning')} ${msg}\n`);
  };

  ConsoleReporter.prototype.question = function question(_question) {
    var _this3 = this;

    var options = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};

    if (!process.stdout.isTTY) {
      return (_promise || _load_promise()).default.reject(new Error("Can't answer a question unless a user TTY"));
    }

    return new (_promise || _load_promise()).default(function (resolve, reject) {
      read({
        prompt: `${_this3.format.dim('question')} ${_question}: `,
        silent: !!options.password,
        output: _this3.stdout,
        input: _this3.stdin
      }, function (err, answer) {
        if (err) {
          if (err.message === 'canceled') {
            process.exitCode = 1;
          }
          reject(err);
        } else {
          if (!answer && options.required) {
            _this3.error(_this3.lang('answerRequired'));
            resolve(_this3.question(_question, options));
          } else {
            resolve(answer);
          }
        }
      });
    });
  };
  // handles basic tree output to console


  ConsoleReporter.prototype.tree = function tree(key, trees) {
    var _this4 = this;

    var _ref6 = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : {},
        _ref6$force = _ref6.force,
        force = _ref6$force === undefined ? false : _ref6$force;

    this.stopProgress();
    //
    if (this.isSilent && !force) {
      return;
    }
    var output = function output(_ref7, titlePrefix, childrenPrefix) {
      var name = _ref7.name,
          children = _ref7.children,
          hint = _ref7.hint,
          color = _ref7.color;

      var formatter = _this4.format;
      var out = (0, (_treeHelper || _load_treeHelper()).getFormattedOutput)({
        prefix: titlePrefix,
        hint,
        color,
        name,
        formatter
      });
      _this4.stdout.write(out);

      if (children && children.length) {
        (0, (_treeHelper || _load_treeHelper()).recurseTree)((0, (_treeHelper || _load_treeHelper()).sortTrees)(children), childrenPrefix, output);
      }
    };
    (0, (_treeHelper || _load_treeHelper()).recurseTree)((0, (_treeHelper || _load_treeHelper()).sortTrees)(trees), '', output);
  };

  ConsoleReporter.prototype.activitySet = function activitySet(total, workers) {
    var _this5 = this;

    if (!this.isTTY || this.noProgress) {
      return _BaseReporter.prototype.activitySet.call(this, total, workers);
    }

    var spinners = [];
    var reporterSpinners = this._spinners;

    for (var i = 1; i < workers; i++) {
      this.log('');
    }

    var _loop2 = function _loop2(_i4) {
      var spinner = new (_spinnerProgress || _load_spinnerProgress()).default(_this5.stderr, _i4);
      reporterSpinners.add(spinner);
      spinner.start();

      var prefix = null;
      var current = 0;
      var updatePrefix = function updatePrefix() {
        spinner.setPrefix(`${_this5.format.dim(`[${current === 0 ? '-' : current}/${total}]`)} `);
      };
      var clear = function clear() {
        prefix = null;
        current = 0;
        updatePrefix();
        spinner.setText('waiting...');
      };
      clear();

      spinners.unshift({
        clear,

        setPrefix(_current, _prefix) {
          current = _current;
          prefix = _prefix;
          spinner.setText(prefix);
          updatePrefix();
        },

        tick(msg) {
          if (prefix) {
            msg = `${prefix}: ${msg}`;
          }
          spinner.setText(msg);
        },

        end() {
          spinner.stop();
          reporterSpinners.delete(spinner);
        }
      });
    };

    for (var _i4 = 0; _i4 < workers; _i4++) {
      _loop2(_i4);
    }

    return {
      spinners,
      end: function end() {
        for (var _iterator4 = spinners, _isArray4 = Array.isArray(_iterator4), _i5 = 0, _iterator4 = _isArray4 ? _iterator4 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator4);;) {
          var _ref8;

          if (_isArray4) {
            if (_i5 >= _iterator4.length) break;
            _ref8 = _iterator4[_i5++];
          } else {
            _i5 = _iterator4.next();
            if (_i5.done) break;
            _ref8 = _i5.value;
          }

          var _spinner = _ref8;

          _spinner.end();
        }
        readline.moveCursor(_this5.stdout, 0, -workers + 1);
      }
    };
  };

  ConsoleReporter.prototype.activity = function activity() {
    if (!this.isTTY) {
      return {
        tick() {},
        end() {}
      };
    }
    var reporterSpinners = this._spinners;

    var spinner = new (_spinnerProgress || _load_spinnerProgress()).default(this.stderr);
    spinner.start();

    reporterSpinners.add(spinner);

    return {
      tick(name) {
        spinner.setText(name);
      },

      end() {
        spinner.stop();
        reporterSpinners.delete(spinner);
      }
    };
  };

  ConsoleReporter.prototype.select = function select(header, question, options) {
    var _this6 = this;

    if (!this.isTTY) {
      return (_promise || _load_promise()).default.reject(new Error("Can't answer a question unless a user TTY"));
    }

    var rl = readline.createInterface({
      input: this.stdin,
      output: this.stdout,
      terminal: true
    });

    var questions = options.map(function (opt) {
      return opt.name;
    });
    var answers = options.map(function (opt) {
      return opt.value;
    });

    function toIndex(input) {
      var index = answers.indexOf(input);

      if (index >= 0) {
        return index;
      } else {
        return +input;
      }
    }

    return new (_promise || _load_promise()).default(function (resolve) {
      _this6.info(header);

      for (var i = 0; i < questions.length; i++) {
        _this6.log(`  ${_this6.format.dim(`${i + 1})`)} ${questions[i]}`);
      }

      var ask = function ask() {
        rl.question(`${question}: `, function (input) {
          var index = toIndex(input);

          if (isNaN(index)) {
            _this6.log('Not a number');
            ask();
            return;
          }

          if (index <= 0 || index > options.length) {
            _this6.log('Outside answer range');
            ask();
            return;
          }

          // get index
          index--;
          rl.close();
          resolve(answers[index]);
        });
      };

      ask();
    });
  };

  ConsoleReporter.prototype.progress = function progress(count) {
    var _this7 = this;

    if (this.noProgress || count <= 0) {
      return function () {
        // noop
      };
    }

    if (!this.isTTY) {
      return function () {
        // TODO what should the behaviour here be? we could buffer progress messages maybe
      };
    }

    // Clear any potentially old progress bars
    this.stopProgress();

    var bar = this._progressBar = new (_progressBar || _load_progressBar()).default(count, this.stderr, function (progress) {
      if (progress === _this7._progressBar) {
        _this7._progressBar = null;
      }
    });

    bar.render();

    return function () {
      bar.tick();
    };
  };

  ConsoleReporter.prototype.stopProgress = function stopProgress() {
    if (this._progressBar) {
      this._progressBar.stop();
    }
  };

  ConsoleReporter.prototype.prompt = function () {
    var _ref9 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (message, choices) {
      var options = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : {};

      if (!process.stdout.isTTY) {
        return (_promise || _load_promise()).default.reject(new Error("Can't answer a question unless a user TTY"));
      }

      var pageSize = void 0;
      if (process.stdout instanceof tty.WriteStream) {
        pageSize = process.stdout.rows - 2;
      }

      var rl = readline.createInterface({
        input: this.stdin,
        output: this.stdout,
        terminal: true
      });

      // $FlowFixMe: Need to update the type of Inquirer
      var prompt = (_inquirer || _load_inquirer()).default.createPromptModule({
        input: this.stdin,
        output: this.stdout
      });

      var _options$name = options.name,
          name = _options$name === undefined ? 'prompt' : _options$name,
          _options$type = options.type,
          type = _options$type === undefined ? 'input' : _options$type,
          validate = options.validate;

      var answers = yield prompt([{ name, type, message, choices, pageSize, validate }]);

      rl.close();

      return answers[name];
    });

    function prompt(_x5, _x6) {
      return _ref9.apply(this, arguments);
    }

    return prompt;
  }();

  ConsoleReporter.prototype.auditSummary = function auditSummary(auditMetadata) {
    var totalDependencies = auditMetadata.totalDependencies,
        vulnerabilities = auditMetadata.vulnerabilities;

    var totalVulnerabilities = vulnerabilities.info + vulnerabilities.low + vulnerabilities.moderate + vulnerabilities.high + vulnerabilities.critical;
    var summary = this.lang('auditSummary', totalVulnerabilities > 0 ? this.rawText(chalk.red(totalVulnerabilities.toString())) : totalVulnerabilities, totalDependencies);
    this._log(summary);

    if (totalVulnerabilities) {
      var severities = [];
      if (vulnerabilities.info) {
        severities.push(this.lang('auditInfo', vulnerabilities.info));
      }
      if (vulnerabilities.low) {
        severities.push(this.lang('auditLow', vulnerabilities.low));
      }
      if (vulnerabilities.moderate) {
        severities.push(this.lang('auditModerate', vulnerabilities.moderate));
      }
      if (vulnerabilities.high) {
        severities.push(this.lang('auditHigh', vulnerabilities.high));
      }
      if (vulnerabilities.critical) {
        severities.push(this.lang('auditCritical', vulnerabilities.critical));
      }
      this._log(`${this.lang('auditSummarySeverity')} ${severities.join(' | ')}`);
    }
  };

  ConsoleReporter.prototype.auditAction = function auditAction(recommendation) {
    var label = recommendation.action.resolves.length === 1 ? 'vulnerability' : 'vulnerabilities';
    this._log(this.lang('auditResolveCommand', this.rawText(chalk.inverse(recommendation.cmd)), recommendation.action.resolves.length, this.rawText(label)));
    if (recommendation.isBreaking) {
      this._log(this.lang('auditSemverMajorChange'));
    }
  };

  ConsoleReporter.prototype.auditManualReview = function auditManualReview() {
    var tableOptions = {
      colWidths: [78]
    };
    var table = new (_cliTable || _load_cliTable()).default(tableOptions);
    table.push([{
      content: this.lang('auditManualReview'),
      vAlign: 'center',
      hAlign: 'center'
    }]);

    this._log(table.toString());
  };

  ConsoleReporter.prototype.auditAdvisory = function auditAdvisory(resolution, _auditAdvisory) {
    function colorSeverity(severity, message) {
      return auditSeverityColors[severity](message || severity);
    }

    function makeAdvisoryTableRow(patchedIn) {
      var patchRows = [];

      if (patchedIn) {
        patchRows.push({ 'Patched in': patchedIn });
      }

      return [{ [chalk.bold(colorSeverity(_auditAdvisory.severity))]: chalk.bold(_auditAdvisory.title) }, { Package: _auditAdvisory.module_name }].concat(patchRows, [{ 'Dependency of': `${resolution.path.split('>')[0]} ${resolution.dev ? '[dev]' : ''}` }, { Path: resolution.path.split('>').join(' > ') }, { 'More info': `https://www.npmjs.com/advisories/${_auditAdvisory.id}` }]);
    }

    var tableOptions = {
      colWidths: AUDIT_COL_WIDTHS,
      wordWrap: true
    };
    var table = new (_cliTable || _load_cliTable()).default(tableOptions);
    var patchedIn = _auditAdvisory.patched_versions.replace(' ', '') === '<0.0.0' ? 'No patch available' : _auditAdvisory.patched_versions;
    table.push.apply(table, makeAdvisoryTableRow(patchedIn));
    this._log(table.toString());
  };

  return ConsoleReporter;
}((_baseReporter || _load_baseReporter()).default);

exports.default = ConsoleReporter;

/***/ 
