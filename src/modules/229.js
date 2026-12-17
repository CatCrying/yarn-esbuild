// yarn@1.22.22 lib/cli.js - webpack module 229

var global = require("./38.js");
var core = require("./26.js");
var LIBRARY = require("./124.js");
var wksExt = require("./230.js");
var defineProperty = require("./63.js").f;
module.exports = function (name) {
  var $Symbol = core.Symbol || (core.Symbol = LIBRARY ? {} : global.Symbol || {});
  if (name.charAt(0) != '_' && !(name in $Symbol)) defineProperty($Symbol, name, { value: wksExt.f(name) });
};


/***/ 
