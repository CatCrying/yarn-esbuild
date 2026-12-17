// yarn@1.22.22 lib/cli.js - webpack module 519

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});

var _classCallCheck2;

function _load_classCallCheck() {
  return _classCallCheck2 = _interopRequireDefault(require("./3.js"));
}

var _util;

function _load_util() {
  return _util = require("./199.js");
}

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var ProgressBar = function () {
  function ProgressBar(total) {
    var stdout = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : process.stderr;
    var callback = arguments[2];
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, ProgressBar);

    this.stdout = stdout;
    this.total = total;
    this.chars = ProgressBar.bars[0];
    this.delay = 60;
    this.curr = 0;
    this._callback = callback;
    (0, (_util || _load_util()).clearLine)(stdout);
  }

  ProgressBar.prototype.tick = function tick() {
    var _this = this;

    if (this.curr >= this.total) {
      return;
    }

    this.curr++;

    // schedule render
    if (!this.id) {
      this.id = setTimeout(function () {
        return _this.render();
      }, this.delay);
    }
  };

  ProgressBar.prototype.cancelTick = function cancelTick() {
    if (this.id) {
      clearTimeout(this.id);
      this.id = null;
    }
  };

  ProgressBar.prototype.stop = function stop() {
    // "stop" by setting current to end so `tick` becomes noop
    this.curr = this.total;

    this.cancelTick();
    (0, (_util || _load_util()).clearLine)(this.stdout);
    if (this._callback) {
      this._callback(this);
    }
  };

  ProgressBar.prototype.render = function render() {
    // clear throttle
    this.cancelTick();

    var ratio = this.curr / this.total;
    ratio = Math.min(Math.max(ratio, 0), 1);

    // progress without bar
    var bar = ` ${this.curr}/${this.total}`;

    // calculate size of actual bar
    // $FlowFixMe: investigate process.stderr.columns flow error
    var availableSpace = Math.max(0, this.stdout.columns - bar.length - 3);
    var width = Math.min(this.total, availableSpace);
    var completeLength = Math.round(width * ratio);
    var complete = this.chars[0].repeat(completeLength);
    var incomplete = this.chars[1].repeat(width - completeLength);
    bar = `[${complete}${incomplete}]${bar}`;

    (0, (_util || _load_util()).toStartOfLine)(this.stdout);
    this.stdout.write(bar);
  };

  return ProgressBar;
}();

ProgressBar.bars = [['#', '-']];
exports.default = ProgressBar;

/***/ 
