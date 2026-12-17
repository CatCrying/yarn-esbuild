// yarn@1.22.22 lib/cli.js - webpack module 335

var pIE = require("./126.js");
var createDesc = require("./127.js");
var toIObject = require("./90.js");
var toPrimitive = require("./227.js");
var has = require("./89.js");
var IE8_DOM_DEFINE = require("./328.js");
var gOPD = Object.getOwnPropertyDescriptor;

exports.f = require("./69.js") ? gOPD : function getOwnPropertyDescriptor(O, P) {
  O = toIObject(O);
  P = toPrimitive(P, true);
  if (IE8_DOM_DEFINE) try {
    return gOPD(O, P);
  } catch (e) { /* empty */ }
  if (has(O, P)) return createDesc(!pIE.f.call(O, P), O[P]);
};


/***/ 
