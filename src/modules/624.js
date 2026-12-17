// yarn@1.22.22 lib/cli.js - webpack module 624

var anObject = require("./58.js");
var get = require("./231.js");
module.exports = require("./26.js").getIterator = function (it) {
  var iterFn = get(it);
  if (typeof iterFn != 'function') throw TypeError(it + ' is not iterable!');
  return anObject(iterFn.call(it));
};


/***/ 
