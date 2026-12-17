'use strict';

// Stand-ins for the helpers that webpack 3 attaches to __webpack_require__.
// The extracted modules only use d() and i(); n() and o() are here for completeness.

var hasOwn = Object.prototype.hasOwnProperty;

// Object.prototype.hasOwnProperty.call
function o(object, property) {
  return hasOwn.call(object, property);
}

// define getter function for harmony exports
function d(exports, name, getter) {
  if (!o(exports, name)) {
    Object.defineProperty(exports, name, {
      configurable: false,
      enumerable: true,
      get: getter
    });
  }
}

// getDefaultExport function for compatibility with non-harmony modules
function n(module) {
  var getter = module && module.__esModule
    ? function getDefault() { return module['default']; }
    : function getModuleExports() { return module; };
  d(getter, 'a', getter);
  return getter;
}

// identity function for calling harmony imports with the correct context
function i(value) {
  return value;
}

module.exports = { d: d, n: n, o: o, i: i };
