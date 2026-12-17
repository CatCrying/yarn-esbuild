// yarn@1.22.22 lib/cli.js - webpack module 651

/**
 * Detect Electron renderer process, which is node, but we should
 * treat as a browser.
 */

if (typeof process === 'undefined' || process.type === 'renderer') {
  module.exports = require("./650.js");
} else {
  module.exports = require("./652.js");
}


/***/ 
