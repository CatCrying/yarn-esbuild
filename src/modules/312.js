// yarn@1.22.22 lib/cli.js - webpack module 312

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});

var _promise;

function _load_promise() {
  return _promise = _interopRequireDefault(require("./7.js"));
}

var _map;

function _load_map() {
  return _map = _interopRequireDefault(require("./42.js"));
}

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var lockPromises = new (_map || _load_map()).default();

/**
 * Acquires a mutex lock over the given key. If the lock can't be acquired, it waits until it's available.
 * @param key Key to get the lock for.
 * @return {Promise.<Function>} A Promise that resolves when the lock is acquired, with the function that
 * must be called to release the lock.
 */

exports.default = function (key) {
  var unlockNext = void 0;
  var willLock = new (_promise || _load_promise()).default(function (resolve) {
    return unlockNext = resolve;
  });
  var lockPromise = lockPromises.get(key) || (_promise || _load_promise()).default.resolve();
  var willUnlock = lockPromise.then(function () {
    return unlockNext;
  });
  lockPromises.set(key, lockPromise.then(function () {
    return willLock;
  }));
  return willUnlock;
};

/***/ 
