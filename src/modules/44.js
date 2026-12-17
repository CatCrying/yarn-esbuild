// yarn@1.22.22 lib/cli.js - webpack module 44

var store = require("./225.js")('wks');
var uid = require("./162.js");
var Symbol = require("./38.js").Symbol;
var USE_SYMBOL = typeof Symbol == 'function';

var $exports = module.exports = function (name) {
  return store[name] || (store[name] =
    USE_SYMBOL && Symbol[name] || (USE_SYMBOL ? Symbol : uid)('Symbol.' + name));
};

$exports.store = store;


/***/ 
