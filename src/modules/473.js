// yarn@1.22.22 lib/cli.js - webpack module 473

"use strict";

/**
 * `password` type prompt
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

function mask(input, maskChar) {
  input = String(input);
  maskChar = typeof maskChar === 'string' ? maskChar : '*';
  if (input.length === 0) {
    return '';
  }

  return new Array(input.length + 1).join(maskChar);
}

var PasswordPrompt = function (_Base) {
  (0, (_inherits2 || _load_inherits()).default)(PasswordPrompt, _Base);

  function PasswordPrompt() {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, PasswordPrompt);
    return (0, (_possibleConstructorReturn2 || _load_possibleConstructorReturn()).default)(this, _Base.apply(this, arguments));
  }

  /**
   * Start the Inquiry session
   * @param  {Function} cb      Callback when prompt is done
   * @return {this}
   */

  PasswordPrompt.prototype._run = function _run(cb) {
    this.done = cb;

    var events = observe(this.rl);

    // Once user confirm (enter key)
    var submit = events.line.pipe(map(this.filterInput.bind(this)));

    var validation = this.handleSubmitEvents(submit);
    validation.success.forEach(this.onEnd.bind(this));
    validation.error.forEach(this.onError.bind(this));

    if (this.opt.mask) {
      events.keypress.pipe(takeUntil(validation.success)).forEach(this.onKeypress.bind(this));
    }

    // Init
    this.render();

    return this;
  };

  /**
   * Render the prompt to screen
   * @return {PasswordPrompt} self
   */

  PasswordPrompt.prototype.render = function render(error) {
    var message = this.getQuestion();
    var bottomContent = '';

    if (this.status === 'answered') {
      message += this.opt.mask ? chalk.cyan(mask(this.answer, this.opt.mask)) : chalk.italic.dim('[hidden]');
    } else if (this.opt.mask) {
      message += mask(this.rl.line || '', this.opt.mask);
    } else {
      message += chalk.italic.dim('[input is hidden] ');
    }

    if (error) {
      bottomContent = '\n' + chalk.red('>> ') + error;
    }

    this.screen.render(message, bottomContent);
  };

  /**
   * When user press `enter` key
   */

  PasswordPrompt.prototype.filterInput = function filterInput(input) {
    if (!input) {
      return this.opt.default == null ? '' : this.opt.default;
    }
    return input;
  };

  PasswordPrompt.prototype.onEnd = function onEnd(state) {
    this.status = 'answered';
    this.answer = state.value;

    // Re-render prompt
    this.render();

    this.screen.done();
    this.done(state.value);
  };

  PasswordPrompt.prototype.onError = function onError(state) {
    this.render(state.isValid);
  };

  PasswordPrompt.prototype.onKeypress = function onKeypress() {
    this.render();
  };

  return PasswordPrompt;
}(Base);

module.exports = PasswordPrompt;

/***/ 
