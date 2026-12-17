// yarn@1.22.22 lib/cli.js - webpack module 795

"use strict";



var loader = require("./797.js");
var dumper = require("./796.js");


function deprecated(name) {
  return function () {
    throw new Error('Function ' + name + ' is deprecated and cannot be used.');
  };
}


module.exports.Type                = require("./30.js");
module.exports.Schema              = require("./108.js");
module.exports.FAILSAFE_SCHEMA     = require("./239.js");
module.exports.JSON_SCHEMA         = require("./369.js");
module.exports.CORE_SCHEMA         = require("./368.js");
module.exports.DEFAULT_SAFE_SCHEMA = require("./133.js");
module.exports.DEFAULT_FULL_SCHEMA = require("./168.js");
module.exports.load                = loader.load;
module.exports.loadAll             = loader.loadAll;
module.exports.safeLoad            = loader.safeLoad;
module.exports.safeLoadAll         = loader.safeLoadAll;
module.exports.dump                = dumper.dump;
module.exports.safeDump            = dumper.safeDump;
module.exports.YAMLException       = require("./132.js");

// Deprecated schema names from JS-YAML 2.0.x
module.exports.MINIMAL_SCHEMA = require("./239.js");
module.exports.SAFE_SCHEMA    = require("./133.js");
module.exports.DEFAULT_SCHEMA = require("./168.js");

// Deprecated functions from JS-YAML 1.x.x
module.exports.scan           = deprecated('scan');
module.exports.parse          = deprecated('parse');
module.exports.compose        = deprecated('compose');
module.exports.addConstructor = deprecated('addConstructor');


/***/ 
