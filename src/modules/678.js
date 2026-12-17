// yarn@1.22.22 lib/cli.js - webpack module 678

"use strict";


var path = require("path");
var isglob = require("./167.js");

module.exports = function globParent(str) {
	str += 'a'; // preserves full path in case of trailing path separator
	do {str = path.dirname(str)} while (isglob(str));
	return str;
};


/***/ 
