// yarn@1.22.22 lib/cli.js - webpack module 779

"use strict";

const builtinModules = require("./780.js");

const moduleSet = new Set(builtinModules);

module.exports = moduleName => {
	if (typeof moduleName !== 'string') {
		throw new TypeError('Expected a string');
	}

	return moduleSet.has(moduleName);
};


/***/ 
