// yarn@1.22.22 lib/cli.js - webpack module 325

// https://github.com/DavidBruant/Map-Set.prototype.toJSON
var classof = require("./214.js");
var from = require("./606.js");
module.exports = function (NAME) {
  return function toJSON() {
    if (classof(this) != NAME) throw TypeError(NAME + "#toJSON isn't generic");
    return from(this);
  };
};


/***/ 
