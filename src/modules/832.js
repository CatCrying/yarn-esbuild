// yarn@1.22.22 lib/cli.js - webpack module 832

"use strict";


const mkdirp = require("./241.js")

module.exports = function (dir, opts) {
  return new Promise((resolve, reject) => {
    mkdirp(dir, opts, (err, made) => err === null ? resolve(made) : reject(err))
  })
}


/***/ 
