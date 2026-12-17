// yarn@1.22.22 lib/cli.js - webpack module 614

"use strict";

var create = require("./125.js");
var descriptor = require("./127.js");
var setToStringTag = require("./128.js");
var IteratorPrototype = {};

// 25.1.2.1.1 %IteratorPrototype%[@@iterator]()
require("./77.js")(IteratorPrototype, require("./44.js")('iterator'), function () { return this; });

module.exports = function (Constructor, NAME, next) {
  Constructor.prototype = create(IteratorPrototype, { next: descriptor(1, next) });
  setToStringTag(Constructor, NAME + ' Iterator');
};


/***/ 
