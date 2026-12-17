// yarn@1.22.22 lib/cli.js - webpack module 285

"use strict";

/**
 * `input` type prompt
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

var chalk = require("./33.js");

var _require = require("./65.js"),
    map = _require.map,
    takeUntil = _require.takeUntil;

var Base = require("./73.js");
var observe = require("./74.js");

var InputPrompt = function (_Base) {
  (0, (_inherits2 || _load_inherits()).default)(InputPrompt, _Base);

  function InputPrompt() {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, InputPrompt);
    return (0, (_possibleConstructorReturn2 || _load_possibleConstructorReturn()).default)(this, _Base.apply(this, arguments));
  }

  /**
   * Start the Inquiry session
   * @param  {Function} cb      Callback when prompt is done
   * @return {this}
   */

  InputPrompt.prototype._run = function _run(cb) {
    this.done = cb;

    // Once user confirm (enter key)
    var events = observe(this.rl);
    var submit = events.line.pipe(map(this.filterInput.bind(this)));

    var validation = this.handleSubmitEvents(submit);
    validation.success.forEach(this.onEnd.bind(this));
    validation.error.forEach(this.onError.bind(this));

    events.keypress.pipe(takeUntil(validation.success)).forEach(this.onKeypress.bind(this));

    // Init
    this.render();

    return this;
  };

  /**
   * Render the prompt to screen
   * @return {InputPrompt} self
   */

  InputPrompt.prototype.render = function render(error) {
    var bottomContent = '';
    var appendContent = '';
    var message = this.getQuestion();
    var transformer = this.opt.transformer;
    var isFinal = this.status === 'answered';

    if (isFinal) {
      appendContent = this.answer;
    } else {
      appendContent = this.rl.line;
    }

    if (transformer) {
      message += transformer(appendContent, this.answers, { isFinal });
    } else {
      message += isFinal ? chalk.cyan(appendContent) : appendContent;
    }

    if (error) {
      bottomContent = chalk.red('>> ') + error;
    }

    this.screen.render(message, bottomContent);
  };

  /**
   * When user press `enter` key
   */

  InputPrompt.prototype.filterInput = function filterInput(input) {
    if (!input) {
      return this.opt.default == null ? '' : this.opt.default;
    }
    return input;
  };

  InputPrompt.prototype.onEnd = function onEnd(state) {
    this.answer = state.value;
    this.status = 'answered';

    // Re-render prompt
    this.render();

    this.screen.done();
    this.done(state.value);
  };

  InputPrompt.prototype.onError = function onError(state) {
    this.render(state.isValid);
  };

  /**
   * When user press a key
   */

  InputPrompt.prototype.onKeypress = function onKeypress() {
    // If user press a key, just clear the default value
    if (this.opt.default) {
      this.opt.default = undefined;
    }

    this.render();
  };

  return InputPrompt;
}(Base);

module.exports = InputPrompt;

/***/ 
