// yarn@1.22.22 lib/cli.js - webpack module 152

"use strict";


var _classCallCheck2;

function _load_classCallCheck() {
  return _classCallCheck2 = _interopRequireDefault(require("./3.js"));
}

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var chalk = require("./33.js");
var figures = require("./233.js");

/**
 * Separator object
 * Used to space/separate choices group
 * @constructor
 * @param {String} line   Separation line content (facultative)
 */

var Separator = function () {
  function Separator(line) {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, Separator);

    this.type = 'separator';
    this.line = chalk.dim(line || new Array(15).join(figures.line));
  }

  /**
   * Stringify separator
   * @return {String} the separator display string
   */


  Separator.prototype.toString = function toString() {
    return this.line;
  };

  return Separator;
}();

/**
 * Helper function returning false if object is a separator
 * @param  {Object} obj object to test against
 * @return {Boolean}    `false` if object is a separator
 */

Separator.exclude = function (obj) {
  return obj.type !== 'separator';
};

module.exports = Separator;

/***/ 
