// yarn@1.22.22 lib/cli.js - webpack module 822

var crypto = require("crypto")
var max = Math.pow(2, 32)

module.exports = random
module.exports.cryptographic = true

function random () {
  var buf = crypto
    .randomBytes(4)
    .toString('hex')

  return parseInt(buf, 16) / max
}


/***/ 
