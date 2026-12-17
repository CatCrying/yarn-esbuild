// yarn@1.22.22 lib/cli.js - webpack module 346

// 7.3.20 SpeciesConstructor(O, defaultConstructor)
var anObject = require("./58.js");
var aFunction = require("./88.js");
var SPECIES = require("./44.js")('species');
module.exports = function (O, D) {
  var C = anObject(O).constructor;
  var S;
  return C === undefined || (S = anObject(C)[SPECIES]) == undefined ? D : aFunction(S);
};


/***/ 
