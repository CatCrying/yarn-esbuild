// yarn@1.22.22 lib/cli.js - webpack module 63

var anObject = require("./58.js");
var IE8_DOM_DEFINE = require("./328.js");
var toPrimitive = require("./227.js");
var dP = Object.defineProperty;

exports.f = require("./69.js") ? Object.defineProperty : function defineProperty(O, P, Attributes) {
  anObject(O);
  P = toPrimitive(P, true);
  anObject(Attributes);
  if (IE8_DOM_DEFINE) try {
    return dP(O, P, Attributes);
  } catch (e) { /* empty */ }
  if ('get' in Attributes || 'set' in Attributes) throw TypeError('Accessors not supported!');
  if ('value' in Attributes) O[P] = Attributes.value;
  return O;
};


/***/ 
