// yarn@1.22.22 lib/cli.js - webpack module 224

var shared = require("./225.js")('keys');
var uid = require("./162.js");
module.exports = function (key) {
  return shared[key] || (shared[key] = uid(key));
};


/***/ 
