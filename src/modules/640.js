// yarn@1.22.22 lib/cli.js - webpack module 640

// https://github.com/tc39/proposal-object-values-entries
var $export = require("./34.js");
var $values = require("./619.js")(false);

$export($export.S, 'Object', {
  values: function values(it) {
    return $values(it);
  }
});


/***/ 
