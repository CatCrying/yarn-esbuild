// yarn@1.22.22 lib/cli.js - webpack module 218

// fallback for non-array-like ES3 and non-enumerable old V8 strings
var cof = require("./121.js");
// eslint-disable-next-line no-prototype-builtins
module.exports = Object('z').propertyIsEnumerable(0) ? Object : function (it) {
  return cof(it) == 'String' ? it.split('') : Object(it);
};


/***/ 
