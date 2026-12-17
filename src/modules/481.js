// yarn@1.22.22 lib/cli.js - webpack module 481

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.run = undefined;

var _asyncToGenerator2;

function _load_asyncToGenerator() {
  return _asyncToGenerator2 = _interopRequireDefault(require("./2.js"));
}

var run = exports.run = function () {
  var _ref = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (config, reporter, flags, args) {
    var binFolder = path.join(config.cwd, config.registryFolders[0], '.bin');
    if (args.length === 0) {
      reporter.log(binFolder, { force: true });
    } else {
      var binEntries = yield (0, (_run || _load_run()).getBinEntries)(config);

      var binName = args[0];
      var binPath = binEntries.get(binName);

      if (binPath) {
        reporter.log(binPath, { force: true });
      } else {
        reporter.error(reporter.lang('packageBinaryNotFound', binName));
      }
    }
  });

  return function run(_x, _x2, _x3, _x4) {
    return _ref.apply(this, arguments);
  };
}();

exports.hasWrapper = hasWrapper;
exports.setFlags = setFlags;

var _run;

function _load_run() {
  return _run = require("./296.js");
}

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var path = require("path");

function hasWrapper(commander) {
  return false;
}

function setFlags(commander) {
  commander.description('Displays the location of the yarn bin folder.');
}

/***/ 
