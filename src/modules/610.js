// yarn@1.22.22 lib/cli.js - webpack module 610

// 9.4.2.3 ArraySpeciesCreate(originalArray, length)
var speciesConstructor = require("./609.js");

module.exports = function (original, length) {
  return new (speciesConstructor(original))(length);
};


/***/ 
