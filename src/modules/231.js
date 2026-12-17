// yarn@1.22.22 lib/cli.js - webpack module 231

var classof = require("./214.js");
var ITERATOR = require("./44.js")('iterator');
var Iterators = require("./123.json");
module.exports = require("./26.js").getIteratorMethod = function (it) {
  if (it != undefined) return it[ITERATOR]
    || it['@@iterator']
    || Iterators[classof(it)];
};


/***/ 
