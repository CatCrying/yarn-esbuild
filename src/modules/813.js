// yarn@1.22.22 lib/cli.js - webpack module 813

"use strict";


var Type = require("./30.js");

module.exports = new Type('tag:yaml.org,2002:str', {
  kind: 'scalar',
  construct: function (data) { return data !== null ? data : ''; }
});


/***/ 
