// yarn@1.22.22 lib/cli.js - webpack module 478

"use strict";


var _ = require("./45.js");

var _require = require("./173.js"),
    from = _require.from,
    of = _require.of;

var runAsync = require("./172.js");

/**
 * Resolve a question property value if it is passed as a function.
 * This method will overwrite the property on the question object with the received value.
 * @param  {Object} question - Question object
 * @param  {String} prop     - Property to fetch name
 * @param  {Object} answers  - Answers object
 * @return {Rx.Observable}   - Observable emitting once value is known
 */

exports.fetchAsyncQuestionProperty = function (question, prop, answers) {
  if (!_.isFunction(question[prop])) {
    return of(question);
  }

  return from(runAsync(question[prop])(answers).then(function (value) {
    question[prop] = value;
    return question;
  }));
};

/***/ 
