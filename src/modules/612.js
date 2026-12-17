// yarn@1.22.22 lib/cli.js - webpack module 612

"use strict";

var $defineProperty = require("./63.js");
var createDesc = require("./127.js");

module.exports = function (object, index, value) {
  if (index in object) $defineProperty.f(object, index, createDesc(0, value));
  else object[index] = value;
};


/***/ 
