// yarn@1.22.22 lib/cli.js - webpack module 474

"use strict";

/**
 * `rawlist` type prompt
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
    map = _require.map,
    takeUntil = _require.takeUntil;

var Base = require("./73.js");
var Separator = require("./152.js");
var observe = require("./74.js");
var Paginator = require("./153.js");

var RawListPrompt = function (_Base) {
  (0, (_inherits2 || _load_inherits()).default)(RawListPrompt, _Base);

  function RawListPrompt(questions, rl, answers) {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, RawListPrompt);

    var _this = (0, (_possibleConstructorReturn2 || _load_possibleConstructorReturn()).default)(this, _Base.call(this, questions, rl, answers));

    if (!_this.opt.choices) {
      _this.throwParamError('choices');
    }

    _this.opt.validChoices = _this.opt.choices.filter(Separator.exclude);

    _this.selected = 0;
    _this.rawDefault = 0;

    _.extend(_this.opt, {
      validate: function validate(val) {
        return val != null;
      }
    });

    var def = _this.opt.default;
    if (_.isNumber(def) && def >= 0 && def < _this.opt.choices.realLength) {
      _this.selected = def;
      _this.rawDefault = def;
    } else if (!_.isNumber(def) && def != null) {
      var index = _.findIndex(_this.opt.choices.realChoices, function (_ref) {
        var value = _ref.value;
        return value === def;
      });
      var safeIndex = Math.max(index, 0);
      _this.selected = safeIndex;
      _this.rawDefault = safeIndex;
    }

    // Make sure no default is set (so it won't be printed)
    _this.opt.default = null;

    _this.paginator = new Paginator();
    return _this;
  }

  /**
   * Start the Inquiry session
   * @param  {Function} cb      Callback when prompt is done
   * @return {this}
   */

  RawListPrompt.prototype._run = function _run(cb) {
    this.done = cb;

    // Once user confirm (enter key)
    var events = observe(this.rl);
    var submit = events.line.pipe(map(this.getCurrentValue.bind(this)));

    var validation = this.handleSubmitEvents(submit);
    validation.success.forEach(this.onEnd.bind(this));
    validation.error.forEach(this.onError.bind(this));

    events.keypress.pipe(takeUntil(validation.success)).forEach(this.onKeypress.bind(this));

    // Init the prompt
    this.render();

    return this;
  };

  /**
   * Render the prompt to screen
   * @return {RawListPrompt} self
   */

  RawListPrompt.prototype.render = function render(error) {
    // Render question
    var message = this.getQuestion();
    var bottomContent = '';

    if (this.status === 'answered') {
      message += chalk.cyan(this.answer);
    } else {
      var choicesStr = renderChoices(this.opt.choices, this.selected);
      message += this.paginator.paginate(choicesStr, this.selected, this.opt.pageSize);
      message += '\n  Answer: ';
    }

    message += this.rl.line;

    if (error) {
      bottomContent = '\n' + chalk.red('>> ') + error;
    }

    this.screen.render(message, bottomContent);
  };

  /**
   * When user press `enter` key
   */

  RawListPrompt.prototype.getCurrentValue = function getCurrentValue(index) {
    if (index == null || index === '') {
      index = this.rawDefault;
    } else {
      index -= 1;
    }

    var choice = this.opt.choices.getChoice(index);
    return choice ? choice.value : null;
  };

  RawListPrompt.prototype.onEnd = function onEnd(state) {
    this.status = 'answered';
    this.answer = state.value;

    // Re-render prompt
    this.render();

    this.screen.done();
    this.done(state.value);
  };

  RawListPrompt.prototype.onError = function onError() {
    this.render('Please enter a valid index');
  };

  /**
   * When user press a key
   */

  RawListPrompt.prototype.onKeypress = function onKeypress() {
    var index = this.rl.line.length ? Number(this.rl.line) - 1 : 0;

    if (this.opt.choices.getChoice(index)) {
      this.selected = index;
    } else {
      this.selected = undefined;
    }

    this.render();
  };

  return RawListPrompt;
}(Base);

/**
 * Function for rendering list choices
 * @param  {Number} pointer Position of the pointer
 * @return {String}         Rendered content
 */

function renderChoices(choices, pointer) {
  var output = '';
  var separatorOffset = 0;

  choices.forEach(function (choice, i) {
    output += '\n  ';

    if (choice.type === 'separator') {
      separatorOffset++;
      output += ' ' + choice;
      return;
    }

    var index = i - separatorOffset;
    var display = index + 1 + ') ' + choice.name;
    if (index === pointer) {
      display = chalk.cyan(display);
    }
    output += display;
  });

  return output;
}

module.exports = RawListPrompt;

/***/ 
