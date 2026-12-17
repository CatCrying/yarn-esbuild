// yarn@1.22.22 lib/cli.js - webpack module 77

var dP = require("./63.js");
var createDesc = require("./127.js");
module.exports = require("./69.js") ? function (object, key, value) {
  return dP.f(object, key, createDesc(1, value));
} : function (object, key, value) {
  object[key] = value;
  return object;
};


/***/ 
