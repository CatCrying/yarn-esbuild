// yarn@1.22.22 lib/cli.js - webpack module 337

// 19.1.2.9 / 15.2.3.2 Object.getPrototypeOf(O)
var has = require("./89.js");
var toObject = require("./103.js");
var IE_PROTO = require("./224.js")('IE_PROTO');
var ObjectProto = Object.prototype;

module.exports = Object.getPrototypeOf || function (O) {
  O = toObject(O);
  if (has(O, IE_PROTO)) return O[IE_PROTO];
  if (typeof O.constructor == 'function' && O instanceof O.constructor) {
    return O.constructor.prototype;
  } return O instanceof Object ? ObjectProto : null;
};


/***/ 
