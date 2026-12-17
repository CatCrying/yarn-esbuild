// yarn@1.22.22 lib/cli.js - webpack module 479

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});

exports.default = function (message) {
  return {
    useless: true,
    run() {
      throw new (_errors || _load_errors()).MessageError(message);
    },
    setFlags: function setFlags() {},
    hasWrapper: function hasWrapper() {
      return true;
    }
  };
};

var _errors;

function _load_errors() {
  return _errors = require("./6.js");
}

/***/ 
