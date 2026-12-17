// yarn@1.22.22 lib/cli.js - webpack module 476

"use strict";


var _promise;

function _load_promise() {
  return _promise = _interopRequireDefault(require("./7.js"));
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

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var _ = require("./45.js");

var _require = require("./173.js"),
    defer = _require.defer,
    empty = _require.empty,
    from = _require.from,
    of = _require.of;

var _require2 = require("./65.js"),
    concatMap = _require2.concatMap,
    filter = _require2.filter,
    publish = _require2.publish,
    reduce = _require2.reduce;

var runAsync = require("./172.js");
var utils = require("./478.js");
var Base = require("./286.js");

/**
 * Base interface class other can inherits from
 */

var PromptUI = function (_Base) {
  (0, (_inherits2 || _load_inherits()).default)(PromptUI, _Base);

  function PromptUI(prompts, opt) {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, PromptUI);

    var _this = (0, (_possibleConstructorReturn2 || _load_possibleConstructorReturn()).default)(this, _Base.call(this, opt));

    _this.prompts = prompts;
    return _this;
  }

  PromptUI.prototype.run = function run(questions) {
    var _this2 = this;

    // Keep global reference to the answers
    this.answers = {};

    // Make sure questions is an array.
    if (_.isPlainObject(questions)) {
      questions = [questions];
    }

    // Create an observable, unless we received one as parameter.
    // Note: As this is a public interface, we cannot do an instanceof check as we won't
    // be using the exact same object in memory.
    var obs = _.isArray(questions) ? from(questions) : questions;

    this.process = obs.pipe(concatMap(this.processQuestion.bind(this)), publish() // Creates a hot Observable. It prevents duplicating prompts.
    );

    this.process.connect();

    return this.process.pipe(reduce(function (answers, answer) {
      _.set(_this2.answers, answer.name, answer.answer);
      return _this2.answers;
    }, {})).toPromise((_promise || _load_promise()).default).then(this.onCompletion.bind(this));
  };

  /**
   * Once all prompt are over
   */

  PromptUI.prototype.onCompletion = function onCompletion() {
    this.close();

    return this.answers;
  };

  PromptUI.prototype.processQuestion = function processQuestion(question) {
    var _this3 = this;

    question = _.clone(question);
    return defer(function () {
      var obs = of(question);

      return obs.pipe(concatMap(_this3.setDefaultType.bind(_this3)), concatMap(_this3.filterIfRunnable.bind(_this3)), concatMap(function () {
        return utils.fetchAsyncQuestionProperty(question, 'message', _this3.answers);
      }), concatMap(function () {
        return utils.fetchAsyncQuestionProperty(question, 'default', _this3.answers);
      }), concatMap(function () {
        return utils.fetchAsyncQuestionProperty(question, 'choices', _this3.answers);
      }), concatMap(_this3.fetchAnswer.bind(_this3)));
    });
  };

  PromptUI.prototype.fetchAnswer = function fetchAnswer(question) {
    var _this4 = this;

    var Prompt = this.prompts[question.type];
    this.activePrompt = new Prompt(question, this.rl, this.answers);
    return defer(function () {
      return from(_this4.activePrompt.run().then(function (answer) {
        return { name: question.name, answer: answer };
      }));
    });
  };

  PromptUI.prototype.setDefaultType = function setDefaultType(question) {
    // Default type to input
    if (!this.prompts[question.type]) {
      question.type = 'input';
    }
    return defer(function () {
      return of(question);
    });
  };

  PromptUI.prototype.filterIfRunnable = function filterIfRunnable(question) {
    if (question.when === false) {
      return empty();
    }

    if (!_.isFunction(question.when)) {
      return of(question);
    }

    var answers = this.answers;
    return defer(function () {
      return from(runAsync(question.when)(answers).then(function (shouldRun) {
        if (shouldRun) {
          return question;
        }
      })).pipe(filter(function (val) {
        return val != null;
      }));
    });
  };

  return PromptUI;
}(Base);

module.exports = PromptUI;

/***/ 
