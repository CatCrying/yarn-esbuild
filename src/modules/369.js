// yarn@1.22.22 lib/cli.js - webpack module 369

"use strict";
// Standard YAML's JSON schema.
// http://www.yaml.org/spec/1.2/spec.html#id2803231
//
// NOTE: JS-YAML does not support schema-specific tag resolution restrictions.
// So, this schema is not such strict as defined in the YAML specification.
// It allows numbers in binary notaion, use `Null` and `NULL` as `null`, etc.





var Schema = require("./108.js");


module.exports = new Schema({
  include: [
    require("./239.js")
  ],
  implicit: [
    require("./808.js"),
    require("./800.js"),
    require("./802.js"),
    require("./801.js")
  ]
});


/***/ 
