// yarn@1.22.22 lib/cli.js - webpack module 338

var has = require("./89.js");
var toIObject = require("./90.js");
var arrayIndexOf = require("./607.js")(false);
var IE_PROTO = require("./224.js")('IE_PROTO');

module.exports = function (object, names) {
  var O = toIObject(object);
  var i = 0;
  var result = [];
  var key;
  for (key in O) if (key != IE_PROTO) has(O, key) && result.push(key);
  // Don't enum bug & hidden keys
  while (names.length > i) if (has(O, key = names[i++])) {
    ~arrayIndexOf(result, key) || result.push(key);
  }
  return result;
};


/***/ 
