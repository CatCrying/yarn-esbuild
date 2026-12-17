// yarn@1.22.22 lib/cli.js - webpack module 90

// to indexed object, toObject with fallback for non-array-like ES3 strings
var IObject = require("./218.js");
var defined = require("./215.js");
module.exports = function (it) {
  return IObject(defined(it));
};


/***/ 
