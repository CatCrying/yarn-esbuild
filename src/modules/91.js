// yarn@1.22.22 lib/cli.js - webpack module 91

var Stream = require("stream");
if (process.env.READABLE_STREAM === 'disable' && Stream) {
  module.exports = Stream;
  exports = module.exports = Stream.Readable;
  exports.Readable = Stream.Readable;
  exports.Writable = Stream.Writable;
  exports.Duplex = Stream.Duplex;
  exports.Transform = Stream.Transform;
  exports.PassThrough = Stream.PassThrough;
  exports.Stream = Stream;
} else {
  exports = module.exports = require("./376.js");
  exports.Stream = Stream || exports;
  exports.Readable = exports;
  exports.Writable = require("./378.js");
  exports.Duplex = require("./110.js");
  exports.Transform = require("./377.js");
  exports.PassThrough = require("./864.js");
}


/***/ 
