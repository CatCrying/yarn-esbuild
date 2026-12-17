// yarn@1.22.22 lib/cli.js - webpack module 1019

"use strict";

var ansiRegex = require("./446.js")();

module.exports = function (str) {
	return typeof str === 'string' ? str.replace(ansiRegex, '') : str;
};


/***/ 
