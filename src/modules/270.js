// yarn@1.22.22 lib/cli.js - webpack module 270

"use strict";

const ansiRegex = require("./1020.js");

module.exports = input => typeof input === 'string' ? input.replace(ansiRegex(), '') : input;


/***/ 
