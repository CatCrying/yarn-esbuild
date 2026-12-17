// yarn@1.22.22 lib/cli.js - webpack module 472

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

var Input = require("./285.js");

/**
 * Extention of the Input prompt specifically for use with number inputs.
 */

var NumberPrompt = function (_Input) {
  (0, (_inherits2 || _load_inherits()).default)(NumberPrompt, _Input);

  function NumberPrompt() {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, NumberPrompt);
    return (0, (_possibleConstructorReturn2 || _load_possibleConstructorReturn()).default)(this, _Input.apply(this, arguments));
  }

  NumberPrompt.prototype.filterInput = function filterInput(input) {
    if (input && typeof input === 'string') {
      input = input.trim();
      // Match a number in the input
      var numberMatch = input.match(/(^-?\d+|^\d+\.\d*|^\d*\.\d+)(e\d+)?$/);
      // If a number is found, return that input.
      if (numberMatch) {
        return Number(numberMatch[0]);
      }
    }
    // If the input was invalid return the default value.
    return this.opt.default == null ? NaN : this.opt.default;
  };

  return NumberPrompt;
}(Input);

module.exports = NumberPrompt;

/***/ 
