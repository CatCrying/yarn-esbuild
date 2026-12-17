// yarn@1.22.22 lib/cli.js - webpack module 468

"use strict";

/**
 * `confirm` type prompt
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

var _ = require("./45.js");
var chalk = require("./33.js");

var _require = require("./65.js"),
    take = _require.take,
    takeUntil = _require.takeUntil;

var Base = require("./73.js");
var observe = require("./74.js");

var ConfirmPrompt = function (_Base) {
  (0, (_inherits2 || _load_inherits()).default)(ConfirmPrompt, _Base);

  function ConfirmPrompt(questions, rl, answers) {
    var _ret;

    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, ConfirmPrompt);

    var _this = (0, (_possibleConstructorReturn2 || _load_possibleConstructorReturn()).default)(this, _Base.call(this, questions, rl, answers));

    var rawDefault = true;

    _.extend(_this.opt, {
      filter: function filter(input) {
        var value = rawDefault;
        if (input != null && input !== '') {
          value = /^y(es)?/i.test(input);
        }
        return value;
      }
    });

    if (_.isBoolean(_this.opt.default)) {
      rawDefault = _this.opt.default;
    }

    _this.opt.default = rawDefault ? 'Y/n' : 'y/N';

    return _ret = _this, (0, (_possibleConstructorReturn2 || _load_possibleConstructorReturn()).default)(_this, _ret);
  }

  /**
   * Start the Inquiry session
   * @param  {Function} cb   Callback when prompt is done
   * @return {this}
   */

  ConfirmPrompt.prototype._run = function _run(cb) {
    this.done = cb;

    // Once user confirm (enter key)
    var events = observe(this.rl);
    events.keypress.pipe(takeUntil(events.line)).forEach(this.onKeypress.bind(this));

    events.line.pipe(take(1)).forEach(this.onEnd.bind(this));

    // Init
    this.render();

    return this;
  };

  /**
   * Render the prompt to screen
   * @return {ConfirmPrompt} self
   */

  ConfirmPrompt.prototype.render = function render(answer) {
    var message = this.getQuestion();

    if (typeof answer === 'boolean') {
      message += chalk.cyan(answer ? 'Yes' : 'No');
    } else {
      message += this.rl.line;
    }

    this.screen.render(message);

    return this;
  };

  /**
   * When user press `enter` key
   */

  ConfirmPrompt.prototype.onEnd = function onEnd(input) {
    this.status = 'answered';

    var output = this.opt.filter(input);
    this.render(output);

    this.screen.done();
    this.done(output);
  };

  /**
   * When user press a key
   */

  ConfirmPrompt.prototype.onKeypress = function onKeypress() {
    this.render();
  };

  return ConfirmPrompt;
}(Base);

module.exports = ConfirmPrompt;

/***/ 
