// yarn@1.22.22 lib/cli.js - webpack module 422

"use strict";


var scan = require("./1011.js")
var parse = require("./1010.js")

module.exports = function (source) {
  return parse(scan(source))
}


/***/ 
