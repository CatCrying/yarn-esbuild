// yarn@1.22.22 lib/cli.js - webpack module 168

"use strict";
// JS-YAML's default schema for `load` function.
// It is not described in the YAML specification.
//
// This schema is based on JS-YAML's default safe schema and includes
// JavaScript-specific types: !!js/undefined, !!js/regexp and !!js/function.
//
// Also this schema is used as default base schema at `Schema.create` function.





var Schema = require("./108.js");


module.exports = Schema.DEFAULT = new Schema({
  include: [
    require("./133.js")
  ],
  explicit: [
    require("./805.js"),
    require("./804.js"),
    require("./803.js")
  ]
});


/***/ 
