// yarn@1.22.22 lib/cli.js - webpack module 157

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});

var _promise;

function _load_promise() {
  return _promise = _interopRequireDefault(require("./7.js"));
}

var _keys;

function _load_keys() {
  return _keys = _interopRequireDefault(require("./14.js"));
}

var _stringify;

function _load_stringify() {
  return _stringify = _interopRequireDefault(require("./37.js"));
}

var _classCallCheck2;

function _load_classCallCheck() {
  return _classCallCheck2 = _interopRequireDefault(require("./3.js"));
}

var _map;

function _load_map() {
  return _map = _interopRequireDefault(require("./51.js"));
}

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var debug = require("./651.js")('yarn');

var BlockingQueue = function () {
  function BlockingQueue(alias) {
    var maxConcurrency = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : Infinity;
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, BlockingQueue);

    this.concurrencyQueue = [];
    this.maxConcurrency = maxConcurrency;
    this.runningCount = 0;
    this.warnedStuck = false;
    this.alias = alias;
    this.first = true;

    this.running = (0, (_map || _load_map()).default)();
    this.queue = (0, (_map || _load_map()).default)();

    this.stuckTick = this.stuckTick.bind(this);
  }

  BlockingQueue.prototype.stillActive = function stillActive() {
    if (this.stuckTimer) {
      clearTimeout(this.stuckTimer);
    }

    this.stuckTimer = setTimeout(this.stuckTick, 5000);

    // We need to check the existence of unref because of https://github.com/facebook/jest/issues/4559
    // $FlowFixMe: Node's setInterval returns a Timeout, not a Number
    this.stuckTimer.unref && this.stuckTimer.unref();
  };

  BlockingQueue.prototype.stuckTick = function stuckTick() {
    if (this.runningCount === 1) {
      this.warnedStuck = true;
      debug(`The ${(0, (_stringify || _load_stringify()).default)(this.alias)} blocking queue may be stuck. 5 seconds ` + `without any activity with 1 worker: ${(0, (_keys || _load_keys()).default)(this.running)[0]}`);
    }
  };

  BlockingQueue.prototype.push = function push(key, factory) {
    var _this = this;

    if (this.first) {
      this.first = false;
    } else {
      this.stillActive();
    }

    return new (_promise || _load_promise()).default(function (resolve, reject) {
      // we're already running so push ourselves to the queue
      var queue = _this.queue[key] = _this.queue[key] || [];
      queue.push({ factory, resolve, reject });

      if (!_this.running[key]) {
        _this.shift(key);
      }
    });
  };

  BlockingQueue.prototype.shift = function shift(key) {
    var _this2 = this;

    if (this.running[key]) {
      delete this.running[key];
      this.runningCount--;

      if (this.stuckTimer) {
        clearTimeout(this.stuckTimer);
        this.stuckTimer = null;
      }

      if (this.warnedStuck) {
        this.warnedStuck = false;
        debug(`${(0, (_stringify || _load_stringify()).default)(this.alias)} blocking queue finally resolved. Nothing to worry about.`);
      }
    }

    var queue = this.queue[key];
    if (!queue) {
      return;
    }

    var _queue$shift = queue.shift(),
        resolve = _queue$shift.resolve,
        reject = _queue$shift.reject,
        factory = _queue$shift.factory;

    if (!queue.length) {
      delete this.queue[key];
    }

    var next = function next() {
      _this2.shift(key);
      _this2.shiftConcurrencyQueue();
    };

    var run = function run() {
      _this2.running[key] = true;
      _this2.runningCount++;

      factory().then(function (val) {
        resolve(val);
        next();
        return null;
      }).catch(function (err) {
        reject(err);
        next();
      });
    };

    this.maybePushConcurrencyQueue(run);
  };

  BlockingQueue.prototype.maybePushConcurrencyQueue = function maybePushConcurrencyQueue(run) {
    if (this.runningCount < this.maxConcurrency) {
      run();
    } else {
      this.concurrencyQueue.push(run);
    }
  };

  BlockingQueue.prototype.shiftConcurrencyQueue = function shiftConcurrencyQueue() {
    if (this.runningCount < this.maxConcurrency) {
      var fn = this.concurrencyQueue.shift();
      if (fn) {
        fn();
      }
    }
  };

  return BlockingQueue;
}();

exports.default = BlockingQueue;

/***/ 
