// yarn@1.22.22 lib/cli.js - webpack module 73

"use strict";

/**
 * Base prompt implementation
 * Should be extended by prompt types.
 */

var _promise;

function _load_promise() {
  return _promise = _interopRequireDefault(require("./7.js"));
}

var _classCallCheck2;

function _load_classCallCheck() {
  return _classCallCheck2 = _interopRequireDefault(require("./3.js"));
}

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var _ = require("./45.js");
var chalk = require("./33.js");
var runAsync = require("./172.js");

var _require = require("./65.js"),
    filter = _require.filter,
    flatMap = _require.flatMap,
    share = _require.share,
    take = _require.take,
    takeUntil = _require.takeUntil;

var Choices = require("./466.js");
var ScreenManager = require("./477.js");

var Prompt = function () {
  function Prompt(question, rl, answers) {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, Prompt);

    // Setup instance defaults property
    _.assign(this, {
      answers: answers,
      status: 'pending'
    });

    // Set defaults prompt options
    this.opt = _.defaults(_.clone(question), {
      validate: function validate() {
        return true;
      },
      filter: function filter(val) {
        return val;
      },
      when: function when() {
        return true;
      },
      suffix: '',
      prefix: chalk.green('?')
    });

    // Make sure name is present
    if (!this.opt.name) {
      this.throwParamError('name');
    }

    // Set default message if no message defined
    if (!this.opt.message) {
      this.opt.message = this.opt.name + ':';
    }

    // Normalize choices
    if (Array.isArray(this.opt.choices)) {
      this.opt.choices = new Choices(this.opt.choices, answers);
    }

    this.rl = rl;
    this.screen = new ScreenManager(this.rl);
  }

  /**
   * Start the Inquiry session and manage output value filtering
   * @return {Promise}
   */

  Prompt.prototype.run = function run() {
    var _this = this;

    return new (_promise || _load_promise()).default(function (resolve) {
      _this._run(function (value) {
        return resolve(value);
      });
    });
  };

  // Default noop (this one should be overwritten in prompts)


  Prompt.prototype._run = function _run(cb) {
    cb();
  };

  /**
   * Throw an error telling a required parameter is missing
   * @param  {String} name Name of the missing param
   * @return {Throw Error}
   */

  Prompt.prototype.throwParamError = function throwParamError(name) {
    throw new Error('You must provide a `' + name + '` parameter');
  };

  /**
   * Called when the UI closes. Override to do any specific cleanup necessary
   */


  Prompt.prototype.close = function close() {
    this.screen.releaseCursor();
  };

  /**
   * Run the provided validation method each time a submit event occur.
   * @param  {Rx.Observable} submit - submit event flow
   * @return {Object}        Object containing two observables: `success` and `error`
   */


  Prompt.prototype.handleSubmitEvents = function handleSubmitEvents(submit) {
    var self = this;
    var validate = runAsync(this.opt.validate);
    var asyncFilter = runAsync(this.opt.filter);
    var validation = submit.pipe(flatMap(function (value) {
      return asyncFilter(value, self.answers).then(function (filteredValue) {
        return validate(filteredValue, self.answers).then(function (isValid) {
          return { isValid: isValid, value: filteredValue };
        }, function (err) {
          return { isValid: err };
        });
      }, function (err) {
        return { isValid: err };
      });
    }), share());

    var success = validation.pipe(filter(function (state) {
      return state.isValid === true;
    }), take(1));
    var error = validation.pipe(filter(function (state) {
      return state.isValid !== true;
    }), takeUntil(success));

    return {
      success: success,
      error: error
    };
  };

  /**
   * Generate the prompt question string
   * @return {String} prompt question string
   */

  Prompt.prototype.getQuestion = function getQuestion() {
    var message = this.opt.prefix + ' ' + chalk.bold(this.opt.message) + this.opt.suffix + chalk.reset(' ');

    // Append the default if available, and if question isn't answered
    if (this.opt.default != null && this.status !== 'answered') {
      // If default password is supplied, hide it
      if (this.opt.type === 'password') {
        message += chalk.italic.dim('[hidden] ');
      } else {
        message += chalk.dim('(' + this.opt.default + ') ');
      }
    }

    return message;
  };

  return Prompt;
}();

module.exports = Prompt;

/***/ 
