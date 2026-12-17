// yarn@1.22.22 lib/cli.js - webpack module 642

"use strict";

// https://github.com/tc39/proposal-promise-try
var $export = require("./34.js");
var newPromiseCapability = require("./221.js");
var perform = require("./340.js");

$export($export.S, 'Promise', { 'try': function (callbackfn) {
  var promiseCapability = newPromiseCapability.f(this);
  var result = perform(callbackfn);
  (result.e ? promiseCapability.reject : promiseCapability.resolve)(result.v);
  return promiseCapability.promise;
} });


/***/ 
