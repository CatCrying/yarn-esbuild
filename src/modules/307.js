// yarn@1.22.22 lib/cli.js - webpack module 307

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});

exports.default = function (from, to, reporter) {
  var parts = to.split('.');
  var fromParts = from.split('.');

  var splitIndex = parts.findIndex(function (part, i) {
    return part !== fromParts[i];
  });
  if (splitIndex === -1) {
    return from;
  }

  var colorized = reporter.format.green(parts.slice(splitIndex).join('.'));
  return parts.slice(0, splitIndex).concat(colorized).join('.');
};

/***/ 
