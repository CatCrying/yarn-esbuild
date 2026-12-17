// yarn@1.22.22 lib/cli.js - webpack module 470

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

var ExpandPrompt = function (_Base) {
  (0, (_inherits2 || _load_inherits()).default)(ExpandPrompt, _Base);

  function ExpandPrompt(questions, rl, answers) {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, ExpandPrompt);

    var _this = (0, (_possibleConstructorReturn2 || _load_possibleConstructorReturn()).default)(this, _Base.call(this, questions, rl, answers));

    if (!_this.opt.choices) {
      _this.throwParamError('choices');
    }

    _this.validateChoices(_this.opt.choices);

    // Add the default `help` (/expand) option
    _this.opt.choices.push({
      key: 'h',
      name: 'Help, list all options',
      value: 'help'
    });

    _this.opt.validate = function (choice) {
      if (choice == null) {
        return 'Please enter a valid command';
      }

      return choice !== 'help';
    };

    // Setup the default string (capitalize the default key)
    _this.opt.default = _this.generateChoicesString(_this.opt.choices, _this.opt.default);

    _this.paginator = new Paginator(_this.screen);
    return _this;
  }

  /**
   * Start the Inquiry session
   * @param  {Function} cb      Callback when prompt is done
   * @return {this}
   */

  ExpandPrompt.prototype._run = function _run(cb) {
    this.done = cb;

    // Save user answer and update prompt to show selected option.
    var events = observe(this.rl);
    var validation = this.handleSubmitEvents(events.line.pipe(map(this.getCurrentValue.bind(this))));
    validation.success.forEach(this.onSubmit.bind(this));
    validation.error.forEach(this.onError.bind(this));
    this.keypressObs = events.keypress.pipe(takeUntil(validation.success)).forEach(this.onKeypress.bind(this));

    // Init the prompt
    this.render();

    return this;
  };

  /**
   * Render the prompt to screen
   * @return {ExpandPrompt} self
   */

  ExpandPrompt.prototype.render = function render(error, hint) {
    var message = this.getQuestion();
    var bottomContent = '';

    if (this.status === 'answered') {
      message += chalk.cyan(this.answer);
    } else if (this.status === 'expanded') {
      var choicesStr = renderChoices(this.opt.choices, this.selectedKey);
      message += this.paginator.paginate(choicesStr, this.selectedKey, this.opt.pageSize);
      message += '\n  Answer: ';
    }

    message += this.rl.line;

    if (error) {
      bottomContent = chalk.red('>> ') + error;
    }

    if (hint) {
      bottomContent = chalk.cyan('>> ') + hint;
    }

    this.screen.render(message, bottomContent);
  };

  ExpandPrompt.prototype.getCurrentValue = function getCurrentValue(input) {
    if (!input) {
      input = this.rawDefault;
    }
    var selected = this.opt.choices.where({ key: input.toLowerCase().trim() })[0];
    if (!selected) {
      return null;
    }

    return selected.value;
  };

  /**
   * Generate the prompt choices string
   * @return {String}  Choices string
   */

  ExpandPrompt.prototype.getChoices = function getChoices() {
    var _this2 = this;

    var output = '';

    this.opt.choices.forEach(function (choice) {
      output += '\n  ';

      if (choice.type === 'separator') {
        output += ' ' + choice;
        return;
      }

      var choiceStr = choice.key + ') ' + choice.name;
      if (_this2.selectedKey === choice.key) {
        choiceStr = chalk.cyan(choiceStr);
      }
      output += choiceStr;
    });

    return output;
  };

  ExpandPrompt.prototype.onError = function onError(state) {
    if (state.value === 'help') {
      this.selectedKey = '';
      this.status = 'expanded';
      this.render();
      return;
    }
    this.render(state.isValid);
  };

  /**
   * When user press `enter` key
   */

  ExpandPrompt.prototype.onSubmit = function onSubmit(state) {
    this.status = 'answered';
    var choice = this.opt.choices.where({ value: state.value })[0];
    this.answer = choice.short || choice.name;

    // Re-render prompt
    this.render();
    this.screen.done();
    this.done(state.value);
  };

  /**
   * When user press a key
   */

  ExpandPrompt.prototype.onKeypress = function onKeypress() {
    this.selectedKey = this.rl.line.toLowerCase();
    var selected = this.opt.choices.where({ key: this.selectedKey })[0];
    if (this.status === 'expanded') {
      this.render();
    } else {
      this.render(null, selected ? selected.name : null);
    }
  };

  /**
   * Validate the choices
   * @param {Array} choices
   */

  ExpandPrompt.prototype.validateChoices = function validateChoices(choices) {
    var formatError;
    var errors = [];
    var keymap = {};
    choices.filter(Separator.exclude).forEach(function (choice) {
      if (!choice.key || choice.key.length !== 1) {
        formatError = true;
      }
      if (keymap[choice.key]) {
        errors.push(choice.key);
      }
      keymap[choice.key] = true;
      choice.key = String(choice.key).toLowerCase();
    });

    if (formatError) {
      throw new Error('Format error: `key` param must be a single letter and is required.');
    }
    if (keymap.h) {
      throw new Error('Reserved key error: `key` param cannot be `h` - this value is reserved.');
    }
    if (errors.length) {
      throw new Error('Duplicate key error: `key` param must be unique. Duplicates: ' + _.uniq(errors).join(', '));
    }
  };

  /**
   * Generate a string out of the choices keys
   * @param  {Array}  choices
   * @param  {Number|String} default - the choice index or name to capitalize
   * @return {String} The rendered choices key string
   */


  ExpandPrompt.prototype.generateChoicesString = function generateChoicesString(choices, defaultChoice) {
    var defIndex = choices.realLength - 1;
    if (_.isNumber(defaultChoice) && this.opt.choices.getChoice(defaultChoice)) {
      defIndex = defaultChoice;
    } else if (_.isString(defaultChoice)) {
      var index = _.findIndex(choices.realChoices, function (_ref) {
        var value = _ref.value;
        return value === defaultChoice;
      });
      defIndex = index === -1 ? defIndex : index;
    }
    var defStr = this.opt.choices.pluck('key');
    this.rawDefault = defStr[defIndex];
    defStr[defIndex] = String(defStr[defIndex]).toUpperCase();
    return defStr.join('');
  };

  return ExpandPrompt;
}(Base);

/**
 * Function for rendering checkbox choices
 * @param  {String} pointer Selected key
 * @return {String}         Rendered content
 */

function renderChoices(choices, pointer) {
  var output = '';

  choices.forEach(function (choice) {
    output += '\n  ';

    if (choice.type === 'separator') {
      output += ' ' + choice;
      return;
    }

    var choiceStr = choice.key + ') ' + choice.name;
    if (pointer === choice.key) {
      choiceStr = chalk.cyan(choiceStr);
    }
    output += choiceStr;
  });

  return output;
}

module.exports = ExpandPrompt;

/***/ 
