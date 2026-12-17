// yarn@1.22.22 lib/cli.js - webpack module 475

"use strict";

/**
 * Sticky bottom bar user interface
 */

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

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var through = require("./1026.js");
var Base = require("./286.js");
var rlUtils = require("./287.js");
var _ = require("./45.js");

var BottomBar = function (_Base) {
  (0, (_inherits2 || _load_inherits()).default)(BottomBar, _Base);

  function BottomBar(opt) {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, BottomBar);

    opt = opt || {};

    var _this = (0, (_possibleConstructorReturn2 || _load_possibleConstructorReturn()).default)(this, _Base.call(this, opt));

    _this.log = through(_this.writeLog.bind(_this));
    _this.bottomBar = opt.bottomBar || '';
    _this.render();
    return _this;
  }

  /**
   * Render the prompt to screen
   * @return {BottomBar} self
   */

  BottomBar.prototype.render = function render() {
    this.write(this.bottomBar);
    return this;
  };

  BottomBar.prototype.clean = function clean() {
    rlUtils.clearLine(this.rl, this.bottomBar.split('\n').length);
    return this;
  };

  /**
   * Update the bottom bar content and rerender
   * @param  {String} bottomBar Bottom bar content
   * @return {BottomBar}           self
   */

  BottomBar.prototype.updateBottomBar = function updateBottomBar(bottomBar) {
    rlUtils.clearLine(this.rl, 1);
    this.rl.output.unmute();
    this.clean();
    this.bottomBar = bottomBar;
    this.render();
    this.rl.output.mute();
    return this;
  };

  /**
   * Write out log data
   * @param {String} data - The log data to be output
   * @return {BottomBar} self
   */

  BottomBar.prototype.writeLog = function writeLog(data) {
    this.rl.output.unmute();
    this.clean();
    this.rl.output.write(this.enforceLF(data.toString()));
    this.render();
    this.rl.output.mute();
    return this;
  };

  /**
   * Make sure line end on a line feed
   * @param  {String} str Input string
   * @return {String}     The input string with a final line feed
   */

  BottomBar.prototype.enforceLF = function enforceLF(str) {
    return str.match(/[\r\n]$/) ? str : str + '\n';
  };

  /**
   * Helper for writing message in Prompt
   * @param {BottomBar} prompt  - The Prompt object that extends tty
   * @param {String} message - The message to be output
   */


  BottomBar.prototype.write = function write(message) {
    var msgLines = message.split(/\n/);
    this.height = msgLines.length;

    // Write message to screen and setPrompt to control backspace
    this.rl.setPrompt(_.last(msgLines));

    if (this.rl.output.rows === 0 && this.rl.output.columns === 0) {
      /* When it's a tty through serial port there's no terminal info and the render will malfunction,
         so we need enforce the cursor to locate to the leftmost position for rendering. */
      rlUtils.left(this.rl, message.length + this.rl.line.length);
    }
    this.rl.output.write(message);
  };

  return BottomBar;
}(Base);

module.exports = BottomBar;

/***/ 
