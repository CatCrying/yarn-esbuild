// yarn@1.22.22 lib/cli.js - webpack module 890

"use strict";

const onetime = require("./843.js");
const signalExit = require("./421.js");

module.exports = onetime(() => {
	signalExit(() => {
		process.stderr.write('\u001b[?25h');
	}, {alwaysLast: true});
});


/***/ 
