// yarn@1.22.22 lib/cli.js - webpack module 641

"use strict";
// https://github.com/tc39/proposal-promise-finally

var $export = require("./34.js");
var core = require("./26.js");
var global = require("./38.js");
var speciesConstructor = require("./346.js");
var promiseResolve = require("./341.js");

$export($export.P + $export.R, 'Promise', { 'finally': function (onFinally) {
  var C = speciesConstructor(this, core.Promise || global.Promise);
  var isFunction = typeof onFinally == 'function';
  return this.then(
    isFunction ? function (x) {
      return promiseResolve(C, onFinally()).then(function () { return x; });
    } : onFinally,
    isFunction ? function (e) {
      return promiseResolve(C, onFinally()).then(function () { throw e; });
    } : onFinally
  );
} });


/***/ 
