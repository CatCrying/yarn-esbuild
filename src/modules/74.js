// yarn@1.22.22 lib/cli.js - webpack module 74

"use strict";


var _require = require("./173.js"),
    fromEvent = _require.fromEvent;

var _require2 = require("./65.js"),
    filter = _require2.filter,
    map = _require2.map,
    share = _require2.share;

function normalizeKeypressEvents(value, key) {
  return { value: value, key: key || {} };
}

module.exports = function (rl) {
  var keypress = fromEvent(rl.input, 'keypress', normalizeKeypressEvents)
  // Ignore `enter` key. On the readline, we only care about the `line` event.
  .pipe(filter(function (_ref) {
    var key = _ref.key;
    return key.name !== 'enter' && key.name !== 'return';
  }));

  return {
    line: fromEvent(rl, 'line'),
    keypress: keypress,

    normalizedUpKey: keypress.pipe(filter(function (_ref2) {
      var key = _ref2.key;
      return key.name === 'up' || key.name === 'k' || key.name === 'p' && key.ctrl;
    }), share()),

    normalizedDownKey: keypress.pipe(filter(function (_ref3) {
      var key = _ref3.key;
      return key.name === 'down' || key.name === 'j' || key.name === 'n' && key.ctrl;
    }), share()),

    numberKey: keypress.pipe(filter(function (e) {
      return e.value && '123456789'.indexOf(e.value) >= 0;
    }), map(function (e) {
      return Number(e.value);
    }), share()),

    spaceKey: keypress.pipe(filter(function (_ref4) {
      var key = _ref4.key;
      return key && key.name === 'space';
    }), share()),
    aKey: keypress.pipe(filter(function (_ref5) {
      var key = _ref5.key;
      return key && key.name === 'a';
    }), share()),
    iKey: keypress.pipe(filter(function (_ref6) {
      var key = _ref6.key;
      return key && key.name === 'i';
    }), share())
  };
};

/***/ 
