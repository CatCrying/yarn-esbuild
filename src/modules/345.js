// yarn@1.22.22 lib/cli.js - webpack module 345

"use strict";

var global = require("./38.js");
var core = require("./26.js");
var dP = require("./63.js");
var DESCRIPTORS = require("./69.js");
var SPECIES = require("./44.js")('species');

module.exports = function (KEY) {
  var C = typeof core[KEY] == 'function' ? core[KEY] : global[KEY];
  if (DESCRIPTORS && C && !C[SPECIES]) dP.f(C, SPECIES, {
    configurable: true,
    get: function () { return this; }
  });
};


/***/ 
