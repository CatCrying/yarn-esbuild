// yarn@1.22.22 lib/cli.js - webpack module 545

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = parsePackageName;


var PKG_INPUT = /(^\S?[^\s@]+)(?:@(\S+))?$/;

function parsePackageName(input) {
  var _PKG_INPUT$exec = PKG_INPUT.exec(input),
      name = _PKG_INPUT$exec[1],
      version = _PKG_INPUT$exec[2];

  return { name, version };
}

/***/ 
