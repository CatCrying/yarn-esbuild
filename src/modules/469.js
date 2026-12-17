// yarn@1.22.22 lib/cli.js - webpack module 469

"use strict";

/**
 * `editor` type prompt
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
var editAsync = require("./758.js").editAsync;
var Base = require("./73.js");
var observe = require("./74.js");

var _require = require("./173.js"),
    Subject = _require.Subject;

var EditorPrompt = function (_Base) {
  (0, (_inherits2 || _load_inherits()).default)(EditorPrompt, _Base);

  function EditorPrompt() {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, EditorPrompt);
    return (0, (_possibleConstructorReturn2 || _load_possibleConstructorReturn()).default)(this, _Base.apply(this, arguments));
  }

  /**
   * Start the Inquiry session
   * @param  {Function} cb      Callback when prompt is done
   * @return {this}
   */

  EditorPrompt.prototype._run = function _run(cb) {
    this.done = cb;

    this.editorResult = new Subject();

    // Open Editor on "line" (Enter Key)
    var events = observe(this.rl);
    this.lineSubscription = events.line.subscribe(this.startExternalEditor.bind(this));

    // Trigger Validation when editor closes
    var validation = this.handleSubmitEvents(this.editorResult);
    validation.success.forEach(this.onEnd.bind(this));
    validation.error.forEach(this.onError.bind(this));

    // Prevents default from being printed on screen (can look weird with multiple lines)
    this.currentText = this.opt.default;
    this.opt.default = null;

    // Init
    this.render();

    return this;
  };

  /**
   * Render the prompt to screen
   * @return {EditorPrompt} self
   */

  EditorPrompt.prototype.render = function render(error) {
    var bottomContent = '';
    var message = this.getQuestion();

    if (this.status === 'answered') {
      message += chalk.dim('Received');
    } else {
      message += chalk.dim('Press <enter> to launch your preferred editor.');
    }

    if (error) {
      bottomContent = chalk.red('>> ') + error;
    }

    this.screen.render(message, bottomContent);
  };

  /**
   * Launch $EDITOR on user press enter
   */

  EditorPrompt.prototype.startExternalEditor = function startExternalEditor() {
    // Pause Readline to prevent stdin and stdout from being modified while the editor is showing
    this.rl.pause();
    editAsync(this.currentText, this.endExternalEditor.bind(this));
  };

  EditorPrompt.prototype.endExternalEditor = function endExternalEditor(error, result) {
    this.rl.resume();
    if (error) {
      this.editorResult.error(error);
    } else {
      this.editorResult.next(result);
    }
  };

  EditorPrompt.prototype.onEnd = function onEnd(state) {
    this.editorResult.unsubscribe();
    this.lineSubscription.unsubscribe();
    this.answer = state.value;
    this.status = 'answered';
    // Re-render prompt
    this.render();
    this.screen.done();
    this.done(this.answer);
  };

  EditorPrompt.prototype.onError = function onError(state) {
    this.render(state.isValid);
  };

  return EditorPrompt;
}(Base);

module.exports = EditorPrompt;

/***/ 
