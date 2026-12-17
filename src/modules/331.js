// yarn@1.22.22 lib/cli.js - webpack module 331

// 7.2.2 IsArray(argument)
var cof = require("./121.js");
module.exports = Array.isArray || function isArray(arg) {
  return cof(arg) == 'Array';
};


/***/ 
