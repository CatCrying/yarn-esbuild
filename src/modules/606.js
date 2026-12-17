// yarn@1.22.22 lib/cli.js - webpack module 606

var forOf = require("./122.js");

module.exports = function (iter, ITERATOR) {
  var result = [];
  forOf(iter, false, result.push, result, ITERATOR);
  return result;
};


/***/ 
