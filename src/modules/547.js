// yarn@1.22.22 lib/cli.js - webpack module 547

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});

var _assign;

function _load_assign() {
  return _assign = _interopRequireDefault(require("./23.js"));
}

exports.findRc = findRc;

var _fs;

function _load_fs() {
  return _fs = require("fs");
}

var _path;

function _load_path() {
  return _path = _interopRequireWildcard(require("path"));
}

var _constants;

function _load_constants() {
  return _constants = require("./13.js");
}

function _interopRequireWildcard(obj) { if (obj && obj.__esModule) { return obj; } else { var newObj = {}; if (obj != null) { for (var key in obj) { if (Object.prototype.hasOwnProperty.call(obj, key)) newObj[key] = obj[key]; } } newObj.default = obj; return newObj; } }

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var etc = '/etc';

var isWin = process.platform === 'win32';
var home = isWin ? process.env.USERPROFILE : process.env.HOME;

function getRcPaths(name, cwd) {
  var configPaths = [];

  function pushConfigPath() {
    for (var _len = arguments.length, segments = Array(_len), _key = 0; _key < _len; _key++) {
      segments[_key] = arguments[_key];
    }

    configPaths.push((_path || _load_path()).join.apply(_path || _load_path(), segments));
    if (segments[segments.length - 1] === `.${name}rc`) {
      configPaths.push((_path || _load_path()).join.apply(_path || _load_path(), segments.slice(0, -1).concat([`.${name}rc.yml`])));
    }
  }

  function unshiftConfigPath() {
    for (var _len2 = arguments.length, segments = Array(_len2), _key2 = 0; _key2 < _len2; _key2++) {
      segments[_key2] = arguments[_key2];
    }

    if (segments[segments.length - 1] === `.${name}rc`) {
      configPaths.unshift((_path || _load_path()).join.apply(_path || _load_path(), segments.slice(0, -1).concat([`.${name}rc.yml`])));
    }
    configPaths.unshift((_path || _load_path()).join.apply(_path || _load_path(), segments));
  }

  if (!isWin) {
    pushConfigPath(etc, name, 'config');
    pushConfigPath(etc, `${name}rc`);
  }

  if (home) {
    pushConfigPath((_constants || _load_constants()).CONFIG_DIRECTORY);
    pushConfigPath(home, '.config', name, 'config');
    pushConfigPath(home, '.config', name);
    pushConfigPath(home, `.${name}`, 'config');
    pushConfigPath(home, `.${name}rc`);
  }

  // add .yarnrc locations relative to the cwd
  while (true) {
    unshiftConfigPath(cwd, `.${name}rc`);

    var upperCwd = (_path || _load_path()).dirname(cwd);
    if (upperCwd === cwd) {
      // we've reached the root
      break;
    } else {
      // continue since there's still more directories to search
      cwd = upperCwd;
    }
  }

  var envVariable = `${name}_config`.toUpperCase();

  if (process.env[envVariable]) {
    pushConfigPath(process.env[envVariable]);
  }

  return configPaths;
}

function parseRcPaths(paths, parser) {
  return (_assign || _load_assign()).default.apply(Object, [{}].concat(paths.map(function (path) {
    try {
      return parser((0, (_fs || _load_fs()).readFileSync)(path).toString(), path);
    } catch (error) {
      if (error.code === 'ENOENT' || error.code === 'EISDIR') {
        return {};
      } else {
        throw error;
      }
    }
  })));
}

function findRc(name, cwd, parser) {
  return parseRcPaths(getRcPaths(name, cwd), parser);
}

/***/ 
