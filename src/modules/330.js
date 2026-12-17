// yarn@1.22.22 lib/cli.js - webpack module 330

// check on default Array iterator
var Iterators = require("./123.json");
var ITERATOR = require("./44.js")('iterator');
var ArrayProto = Array.prototype;

module.exports = function (it) {
  return it !== undefined && (Iterators.Array === it || ArrayProto[ITERATOR] === it);
};


/***/ 
