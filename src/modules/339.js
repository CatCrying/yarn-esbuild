// yarn@1.22.22 lib/cli.js - webpack module 339

// most Object methods by ES6 should accept primitives
var $export = require("./34.js");
var core = require("./26.js");
var fails = require("./76.js");
module.exports = function (KEY, exec) {
  var fn = (core.Object || {})[KEY] || Object[KEY];
  var exp = {};
  exp[KEY] = exec(fn);
  $export($export.S + $export.F * fails(function () { fn(1); }), 'Object', exp);
};


/***/ 
