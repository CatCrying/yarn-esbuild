// yarn@1.22.22 lib/cli.js - webpack module 630

// 19.1.2.9 Object.getPrototypeOf(O)
var toObject = require("./103.js");
var $getPrototypeOf = require("./337.js");

require("./339.js")('getPrototypeOf', function () {
  return function getPrototypeOf(it) {
    return $getPrototypeOf(toObject(it));
  };
});


/***/ 
