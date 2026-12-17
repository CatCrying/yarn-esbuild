// yarn@1.22.22 lib/cli.js - webpack module 128

var def = require("./63.js").f;
var has = require("./89.js");
var TAG = require("./44.js")('toStringTag');

module.exports = function (it, tag, stat) {
  if (it && !has(it = stat ? it : it.prototype, TAG)) def(it, TAG, { configurable: true, value: tag });
};


/***/ 
