// yarn@1.22.22 lib/cli.js - webpack module 58

var isObject = require("./49.js");
module.exports = function (it) {
  if (!isObject(it)) throw TypeError(it + ' is not an object!');
  return it;
};


/***/ 
