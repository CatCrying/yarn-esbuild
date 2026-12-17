// yarn@1.22.22 lib/cli.js - webpack module 435

// Unique ID creation requires a high quality random # generator.  In node.js
// this is pretty straight-forward - we use the crypto API.

var crypto = require("crypto");

module.exports = function nodeRNG() {
  return crypto.randomBytes(16);
};


/***/ 
