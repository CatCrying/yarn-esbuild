// yarn@1.22.22 lib/cli.js - webpack module 216

var isObject = require("./49.js");
var document = require("./38.js").document;
// typeof document.createElement is 'object' in old IE
var is = isObject(document) && isObject(document.createElement);
module.exports = function (it) {
  return is ? document.createElement(it) : {};
};


/***/ 
