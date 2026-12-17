// yarn@1.22.22 lib/cli.js - webpack module 807

"use strict";


var Type = require("./30.js");

function resolveYamlMerge(data) {
  return data === '<<' || data === null;
}

module.exports = new Type('tag:yaml.org,2002:merge', {
  kind: 'scalar',
  resolve: resolveYamlMerge
});


/***/ 
