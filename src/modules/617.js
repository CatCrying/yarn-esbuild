// yarn@1.22.22 lib/cli.js - webpack module 617

var dP = require("./63.js");
var anObject = require("./58.js");
var getKeys = require("./102.js");

module.exports = require("./69.js") ? Object.defineProperties : function defineProperties(O, Properties) {
  anObject(O);
  var keys = getKeys(Properties);
  var length = keys.length;
  var i = 0;
  var P;
  while (length > i) dP.f(O, P = keys[i++], Properties[P]);
  return O;
};


/***/ 
