// yarn@1.22.22 lib/cli.js - webpack module 344

"use strict";

// https://tc39.github.io/proposal-setmap-offrom/
var $export = require("./34.js");

module.exports = function (COLLECTION) {
  $export($export.S, COLLECTION, { of: function of() {
    var length = arguments.length;
    var A = new Array(length);
    while (length--) A[length] = arguments[length];
    return new this(A);
  } });
};


/***/ 
