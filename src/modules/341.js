// yarn@1.22.22 lib/cli.js - webpack module 341

var anObject = require("./58.js");
var isObject = require("./49.js");
var newPromiseCapability = require("./221.js");

module.exports = function (C, x) {
  anObject(C);
  if (isObject(x) && x.constructor === C) return x;
  var promiseCapability = newPromiseCapability.f(C);
  var resolve = promiseCapability.resolve;
  resolve(x);
  return promiseCapability.promise;
};


/***/ 
