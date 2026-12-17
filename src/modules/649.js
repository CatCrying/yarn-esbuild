// yarn@1.22.22 lib/cli.js - webpack module 649

"use strict";

var core = require("./648.js");

module.exports = function (p) {
	p = p || process;
	var c = core();

	p.on('unhandledRejection', c.onUnhandledRejection);
	p.on('rejectionHandled', c.onRejectionHandled);

	return c.currentlyUnhandled;
};


/***/ 
