// yarn@1.22.22 lib/cli.js - webpack module 471

"use strict";

/**
 * `list` type prompt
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
var figures = require("./233.js");
var cliCursor = require("./319.js");
var runAsync = require("./172.js");

var _require = require("./65.js"),
    flatMap = _require.flatMap,
    map = _require.map,
    take = _require.take,
    takeUntil = _require.takeUntil;

var Base = require("./73.js");
var observe = require("./74.js");
var Paginator = require("./153.js");

var ListPrompt = function (_Base) {
  (0, (_inherits2 || _load_inherits()).default)(ListPrompt, _Base);

  function ListPrompt(questions, rl, answers) {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, ListPrompt);

    var _this = (0, (_possibleConstructorReturn2 || _load_possibleConstructorReturn()).default)(this, _Base.call(this, questions, rl, answers));

    if (!_this.opt.choices) {
      _this.throwParamError('choices');
    }

    _this.firstRender = true;
    _this.selected = 0;

    var def = _this.opt.default;

    // If def is a Number, then use as index. Otherwise, check for value.
    if (_.isNumber(def) && def >= 0 && def < _this.opt.choices.realLength) {
      _this.selected = def;
    } else if (!_.isNumber(def) && def != null) {
      var index = _.findIndex(_this.opt.choices.realChoices, function (_ref) {
        var value = _ref.value;
        return value === def;
      });
      _this.selected = Math.max(index, 0);
    }

    // Make sure no default is set (so it won't be printed)
    _this.opt.default = null;

    _this.paginator = new Paginator(_this.screen);
    return _this;
  }

  /**
   * Start the Inquiry session
   * @param  {Function} cb      Callback when prompt is done
   * @return {this}
   */

  ListPrompt.prototype._run = function _run(cb) {
    this.done = cb;

    var self = this;

    var events = observe(this.rl);
    events.normalizedUpKey.pipe(takeUntil(events.line)).forEach(this.onUpKey.bind(this));
    events.normalizedDownKey.pipe(takeUntil(events.line)).forEach(this.onDownKey.bind(this));
    events.numberKey.pipe(takeUntil(events.line)).forEach(this.onNumberKey.bind(this));
    events.line.pipe(take(1), map(this.getCurrentValue.bind(this)), flatMap(function (value) {
      return runAsync(self.opt.filter)(value).catch(function (err) {
        return err;
      });
    })).forEach(this.onSubmit.bind(this));

    // Init the prompt
    cliCursor.hide();
    this.render();

    return this;
  };

  /**
   * Render the prompt to screen
   * @return {ListPrompt} self
   */

  ListPrompt.prototype.render = function render() {
    // Render question
    var message = this.getQuestion();

    if (this.firstRender) {
      message += chalk.dim('(Use arrow keys)');
    }

    // Render choices or answer depending on the state
    if (this.status === 'answered') {
      message += chalk.cyan(this.opt.choices.getChoice(this.selected).short);
    } else {
      var choicesStr = listRender(this.opt.choices, this.selected);
      var indexPosition = this.opt.choices.indexOf(this.opt.choices.getChoice(this.selected));
      message += '\n' + this.paginator.paginate(choicesStr, indexPosition, this.opt.pageSize);
    }

    this.firstRender = false;

    this.screen.render(message);
  };

  /**
   * When user press `enter` key
   */

  ListPrompt.prototype.onSubmit = function onSubmit(value) {
    this.status = 'answered';

    // Rerender prompt
    this.render();

    this.screen.done();
    cliCursor.show();
    this.done(value);
  };

  ListPrompt.prototype.getCurrentValue = function getCurrentValue() {
    return this.opt.choices.getChoice(this.selected).value;
  };

  /**
   * When user press a key
   */


  ListPrompt.prototype.onUpKey = function onUpKey() {
    var len = this.opt.choices.realLength;
    this.selected = this.selected > 0 ? this.selected - 1 : len - 1;
    this.render();
  };

  ListPrompt.prototype.onDownKey = function onDownKey() {
    var len = this.opt.choices.realLength;
    this.selected = this.selected < len - 1 ? this.selected + 1 : 0;
    this.render();
  };

  ListPrompt.prototype.onNumberKey = function onNumberKey(input) {
    if (input <= this.opt.choices.realLength) {
      this.selected = input - 1;
    }
    this.render();
  };

  return ListPrompt;
}(Base);

/**
 * Function for rendering list choices
 * @param  {Number} pointer Position of the pointer
 * @return {String}         Rendered content
 */


function listRender(choices, pointer) {
  var output = '';
  var separatorOffset = 0;

  choices.forEach(function (choice, i) {
    if (choice.type === 'separator') {
      separatorOffset++;
      output += '  ' + choice + '\n';
      return;
    }

    if (choice.disabled) {
      separatorOffset++;
      output += '  - ' + choice.name;
      output += ' (' + (_.isString(choice.disabled) ? choice.disabled : 'Disabled') + ')';
      output += '\n';
      return;
    }

    var isSelected = i - separatorOffset === pointer;
    var line = (isSelected ? figures.pointer + ' ' : '  ') + choice.name;
    if (isSelected) {
      line = chalk.cyan(line);
    }
    output += line + ' \n';
  });

  return output.replace(/\n$/, '');
}

module.exports = ListPrompt;

/***/ 
