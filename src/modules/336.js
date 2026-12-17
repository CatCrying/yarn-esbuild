// yarn@1.22.22 lib/cli.js - webpack module 336

// 19.1.2.7 / 15.2.3.4 Object.getOwnPropertyNames(O)
var $keys = require("./338.js");
var hiddenKeys = require("./217.js").concat('length', 'prototype');

exports.f = Object.getOwnPropertyNames || function getOwnPropertyNames(O) {
  return $keys(O, hiddenKeys);
};


/***/ 
