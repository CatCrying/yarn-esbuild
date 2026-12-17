// yarn@1.22.22 lib/cli.js - webpack module 466

"use strict";


var _classCallCheck2;

function _load_classCallCheck() {
  return _classCallCheck2 = _interopRequireDefault(require("./3.js"));
}

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var assert = require("assert");
var _ = require("./45.js");
var Separator = require("./152.js");
var Choice = require("./465.js");

/**
 * Choices collection
 * Collection of multiple `choice` object
 * @constructor
 * @param {Array} choices  All `choice` to keep in the collection
 */

module.exports = function () {
  function Choices(choices, answers) {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, Choices);

    this.choices = choices.map(function (val) {
      if (val.type === 'separator') {
        if (!(val instanceof Separator)) {
          val = new Separator(val.line);
        }
        return val;
      }
      return new Choice(val, answers);
    });

    this.realChoices = this.choices.filter(Separator.exclude).filter(function (item) {
      return !item.disabled;
    });

    Object.defineProperty(this, 'length', {
      get() {
        return this.choices.length;
      },
      set(val) {
        this.choices.length = val;
      }
    });

    Object.defineProperty(this, 'realLength', {
      get() {
        return this.realChoices.length;
      },
      set() {
        throw new Error('Cannot set `realLength` of a Choices collection');
      }
    });
  }

  /**
   * Get a valid choice from the collection
   * @param  {Number} selector  The selected choice index
   * @return {Choice|Undefined} Return the matched choice or undefined
   */

  Choices.prototype.getChoice = function getChoice(selector) {
    assert(_.isNumber(selector));
    return this.realChoices[selector];
  };

  /**
   * Get a raw element from the collection
   * @param  {Number} selector  The selected index value
   * @return {Choice|Undefined} Return the matched choice or undefined
   */

  Choices.prototype.get = function get(selector) {
    assert(_.isNumber(selector));
    return this.choices[selector];
  };

  /**
   * Match the valid choices against a where clause
   * @param  {Object} whereClause Lodash `where` clause
   * @return {Array}              Matching choices or empty array
   */

  Choices.prototype.where = function where(whereClause) {
    return _.filter(this.realChoices, whereClause);
  };

  /**
   * Pluck a particular key from the choices
   * @param  {String} propertyName Property name to select
   * @return {Array}               Selected properties
   */

  Choices.prototype.pluck = function pluck(propertyName) {
    return _.map(this.realChoices, propertyName);
  };

  // Expose usual Array methods


  Choices.prototype.indexOf = function indexOf() {
    return this.choices.indexOf.apply(this.choices, arguments);
  };

  Choices.prototype.forEach = function forEach() {
    return this.choices.forEach.apply(this.choices, arguments);
  };

  Choices.prototype.filter = function filter() {
    return this.choices.filter.apply(this.choices, arguments);
  };

  Choices.prototype.find = function find(func) {
    return _.find(this.choices, func);
  };

  Choices.prototype.push = function push() {
    var objs = _.map(arguments, function (val) {
      return new Choice(val);
    });
    this.choices.push.apply(this.choices, objs);
    this.realChoices = this.choices.filter(Separator.exclude);
    return this.choices;
  };

  return Choices;
}();

/***/ 
