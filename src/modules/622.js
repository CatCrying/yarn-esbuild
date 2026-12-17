// yarn@1.22.22 lib/cli.js - webpack module 622

var toInteger = require("./226.js");
var max = Math.max;
var min = Math.min;
module.exports = function (index, length) {
  index = toInteger(index);
  return index < 0 ? max(index + length, 0) : min(index, length);
};


/***/ 
