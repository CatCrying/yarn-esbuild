// yarn@1.22.22 lib/cli.js - webpack module 228

var isObject = require("./49.js");
module.exports = function (it, TYPE) {
  if (!isObject(it) || it._t !== TYPE) throw TypeError('Incompatible receiver, ' + TYPE + ' required!');
  return it;
};


/***/ 
