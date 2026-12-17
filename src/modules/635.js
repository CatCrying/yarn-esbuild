// yarn@1.22.22 lib/cli.js - webpack module 635

"use strict";

var strong = require("./324.js");
var validate = require("./228.js");
var SET = 'Set';

// 23.2 Set Objects
module.exports = require("./326.js")(SET, function (get) {
  return function Set() { return get(this, arguments.length > 0 ? arguments[0] : undefined); };
}, {
  // 23.2.3.1 Set.prototype.add(value)
  add: function add(value) {
    return strong.def(validate(this, SET), value = value === 0 ? 0 : value, value);
  }
}, strong);


/***/ 
