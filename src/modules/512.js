// yarn@1.22.22 lib/cli.js - webpack module 512

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.NohoistResolver = exports.HoistManifest = undefined;

var _extends2;

function _load_extends() {
  return _extends2 = _interopRequireDefault(require("./24.js"));
}

var _from;

function _load_from() {
  return _from = _interopRequireDefault(require("./53.js"));
}

var _keys;

function _load_keys() {
  return _keys = _interopRequireDefault(require("./14.js"));
}

var _getIterator2;

function _load_getIterator() {
  return _getIterator2 = _interopRequireDefault(require("./4.js"));
}

var _map;

function _load_map() {
  return _map = _interopRequireDefault(require("./42.js"));
}

var _classCallCheck2;

function _load_classCallCheck() {
  return _classCallCheck2 = _interopRequireDefault(require("./3.js"));
}

var _set;

function _load_set() {
  return _set = _interopRequireDefault(require("./16.js"));
}

var _config;

function _load_config() {
  return _config = _interopRequireDefault(require("./150.js"));
}

var _misc;

function _load_misc() {
  return _misc = require("./28.js");
}

var _micromatch;

function _load_micromatch() {
  return _micromatch = _interopRequireDefault(require("./109.js"));
}

var _workspaceLayout2;

function _load_workspaceLayout() {
  return _workspaceLayout2 = _interopRequireDefault(require("./87.js"));
}

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var invariant = require("./15.js");

var path = require("path");

var historyCounter = 0;

var LINK_TYPES = new (_set || _load_set()).default(['workspace', 'link']);

var HoistManifest = exports.HoistManifest = function () {
  function HoistManifest(key, parts, pkg, loc, isDirectRequire, isRequired, isIncompatible) {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, HoistManifest);

    this.isDirectRequire = isDirectRequire;
    this.isRequired = isRequired;
    this.isIncompatible = isIncompatible;

    this.loc = loc;
    this.pkg = pkg;
    this.key = key;
    this.parts = parts;
    this.originalKey = key;
    this.previousPaths = [];

    this.history = [];
    this.addHistory(`Start position = ${key}`);

    this.isNohoist = false;
    this.originalParentPath = '';

    this.shallowPaths = [];
    this.isShallow = false;
  }

  //focus


  // nohoist info


  HoistManifest.prototype.addHistory = function addHistory(msg) {
    this.history.push(`${++historyCounter}: ${msg}`);
  };

  return HoistManifest;
}();

var PackageHoister = function () {
  function PackageHoister(config, resolver) {
    var _ref = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : {},
        ignoreOptional = _ref.ignoreOptional,
        workspaceLayout = _ref.workspaceLayout;

    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, PackageHoister);

    this.resolver = resolver;
    this.config = config;

    this.ignoreOptional = ignoreOptional;

    this.taintedKeys = new (_map || _load_map()).default();
    this.levelQueue = [];
    this.tree = new (_map || _load_map()).default();

    this.workspaceLayout = workspaceLayout;

    this.nohoistResolver = new NohoistResolver(config, resolver);
  }

  /**
   * Taint this key and prevent any modules from being hoisted to it.
   */

  PackageHoister.prototype.taintKey = function taintKey(key, info) {
    var existingTaint = this.taintedKeys.get(key);
    if (existingTaint && existingTaint.loc !== info.loc) {
      return false;
    } else {
      this.taintedKeys.set(key, info);
      return true;
    }
  };

  /**
   * Implode an array of ancestry parts into a key.
   */

  PackageHoister.prototype.implodeKey = function implodeKey(parts) {
    return parts.join('#');
  };

  /**
   * Seed the hoister with patterns taken from the included resolver.
   */

  PackageHoister.prototype.seed = function seed(patterns) {
    var _this = this;

    this.prepass(patterns);

    for (var _iterator = this.resolver.dedupePatterns(patterns), _isArray = Array.isArray(_iterator), _i = 0, _iterator = _isArray ? _iterator : (0, (_getIterator2 || _load_getIterator()).default)(_iterator);;) {
      var _ref2;

      if (_isArray) {
        if (_i >= _iterator.length) break;
        _ref2 = _iterator[_i++];
      } else {
        _i = _iterator.next();
        if (_i.done) break;
        _ref2 = _i.value;
      }

      var _pattern = _ref2;

      this._seed(_pattern, { isDirectRequire: true });
    }

    var _loop = function _loop() {
      var queue = _this.levelQueue;
      if (!queue.length) {
        _this._propagateRequired();
        return {
          v: void 0
        };
      }

      _this.levelQueue = [];

      // sort queue to get determinism between runs
      queue = queue.sort(function (_ref3, _ref4) {
        var aPattern = _ref3[0];
        var bPattern = _ref4[0];

        return (0, (_misc || _load_misc()).sortAlpha)(aPattern, bPattern);
      });

      // sort the queue again to hoist packages without peer dependencies first
      var sortedQueue = [];
      var availableSet = new (_set || _load_set()).default();

      var hasChanged = true;
      while (queue.length > 0 && hasChanged) {
        hasChanged = false;

        var queueCopy = queue;
        queue = [];
        for (var t = 0; t < queueCopy.length; ++t) {
          var queueItem = queueCopy[t];
          var _pattern2 = queueItem[0];
          var _pkg = _this.resolver.getStrictResolvedPattern(_pattern2);

          var peerDependencies = (0, (_keys || _load_keys()).default)(_pkg.peerDependencies || {});
          var areDependenciesFulfilled = peerDependencies.every(function (peerDependency) {
            return availableSet.has(peerDependency);
          });

          if (areDependenciesFulfilled) {
            // Move the package inside our sorted queue
            sortedQueue.push(queueItem);

            // Add it to our set, so that we know it is available
            availableSet.add(_pattern2);

            // Schedule a next pass, in case other packages had peer dependencies on this one
            hasChanged = true;
          } else {
            queue.push(queueItem);
          }
        }
      }

      // We might end up with some packages left in the queue, that have not been sorted. We reach this codepath if two
      // packages have a cyclic dependency, or if the peer dependency is provided by a parent package. In these case,
      // nothing we can do, so we just add all of these packages to the end of the sorted queue.
      sortedQueue = sortedQueue.concat(queue);

      for (var _iterator2 = sortedQueue, _isArray2 = Array.isArray(_iterator2), _i2 = 0, _iterator2 = _isArray2 ? _iterator2 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator2);;) {
        var _ref6;

        if (_isArray2) {
          if (_i2 >= _iterator2.length) break;
          _ref6 = _iterator2[_i2++];
        } else {
          _i2 = _iterator2.next();
          if (_i2.done) break;
          _ref6 = _i2.value;
        }

        var _ref5 = _ref6;
        var _pattern3 = _ref5[0];
        var parent = _ref5[1];

        var info = _this._seed(_pattern3, { isDirectRequire: false, parent });
        if (info) {
          _this.hoist(info);
        }
      }
    };

    while (true) {
      var _ret = _loop();

      if (typeof _ret === "object") return _ret.v;
    }
  };

  /**
   * Seed the hoister with a specific pattern.
   */

  PackageHoister.prototype._seed = function _seed(pattern, _ref7) {
    var isDirectRequire = _ref7.isDirectRequire,
        parent = _ref7.parent;

    //
    var pkg = this.resolver.getStrictResolvedPattern(pattern);
    var ref = pkg._reference;
    invariant(ref, 'expected reference');

    //
    var parentParts = [];

    var isIncompatible = ref.incompatible;
    var isMarkedAsOptional = ref.optional && this.ignoreOptional;

    var isRequired = isDirectRequire && !ref.ignore && !isIncompatible && !isMarkedAsOptional;

    if (parent) {
      if (!this.tree.get(parent.key)) {
        return null;
      }
      // non ignored dependencies inherit parent's ignored status
      // parent may transition from ignored to non ignored when hoisted if it is used in another non ignored branch
      if (!isDirectRequire && !isIncompatible && parent.isRequired && !isMarkedAsOptional) {
        isRequired = true;
      }
      parentParts = parent.parts;
    }

    //
    var loc = this.config.generateModuleCachePath(ref);
    var parts = parentParts.concat(pkg.name);
    var key = this.implodeKey(parts);
    var info = new HoistManifest(key, parts, pkg, loc, isDirectRequire, isRequired, isIncompatible);

    this.nohoistResolver.initNohoist(info, parent);

    this.tree.set(key, info);
    this.taintKey(key, info);

    //
    var pushed = new (_set || _load_set()).default();
    for (var _iterator3 = ref.dependencies, _isArray3 = Array.isArray(_iterator3), _i3 = 0, _iterator3 = _isArray3 ? _iterator3 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator3);;) {
      var _ref8;

      if (_isArray3) {
        if (_i3 >= _iterator3.length) break;
        _ref8 = _iterator3[_i3++];
      } else {
        _i3 = _iterator3.next();
        if (_i3.done) break;
        _ref8 = _i3.value;
      }

      var depPattern = _ref8;

      if (!pushed.has(depPattern)) {
        this.levelQueue.push([depPattern, info]);
        pushed.add(depPattern);
      }
    }

    return info;
  };

  /**
   * Propagate inherited ignore statuses from non-ignored to ignored packages
   */

  PackageHoister.prototype._propagateRequired = function _propagateRequired() {
    //
    var toVisit = [];

    // enumerate all non-ignored packages
    for (var _iterator4 = this.tree.entries(), _isArray4 = Array.isArray(_iterator4), _i4 = 0, _iterator4 = _isArray4 ? _iterator4 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator4);;) {
      var _ref9;

      if (_isArray4) {
        if (_i4 >= _iterator4.length) break;
        _ref9 = _iterator4[_i4++];
      } else {
        _i4 = _iterator4.next();
        if (_i4.done) break;
        _ref9 = _i4.value;
      }

      var entry = _ref9;

      if (entry[1].isRequired) {
        toVisit.push(entry[1]);
      }
    }

    // visit them
    while (toVisit.length) {
      var info = toVisit.shift();
      var ref = info.pkg._reference;
      invariant(ref, 'expected reference');

      for (var _iterator5 = ref.dependencies, _isArray5 = Array.isArray(_iterator5), _i5 = 0, _iterator5 = _isArray5 ? _iterator5 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator5);;) {
        var _ref10;

        if (_isArray5) {
          if (_i5 >= _iterator5.length) break;
          _ref10 = _iterator5[_i5++];
        } else {
          _i5 = _iterator5.next();
          if (_i5.done) break;
          _ref10 = _i5.value;
        }

        var depPattern = _ref10;

        var depinfo = this._lookupDependency(info, depPattern);

        if (!depinfo) {
          continue;
        }

        var depRef = depinfo.pkg._reference;

        // If it's marked as optional, but the parent is required and the
        // dependency was not listed in `optionalDependencies`, then we mark the
        // dependency as required.
        var isMarkedAsOptional = depRef && depRef.optional && this.ignoreOptional && !(info.isRequired && depRef.hint !== 'optional');

        if (!depinfo.isRequired && !depinfo.isIncompatible && !isMarkedAsOptional) {
          depinfo.isRequired = true;
          depinfo.addHistory(`Mark as non-ignored because of usage by ${info.key}`);
          toVisit.push(depinfo);
        }
      }
    }
  };

  /**
   * Looks up the package a dependency resolves to
   */

  PackageHoister.prototype._lookupDependency = function _lookupDependency(info, depPattern) {
    //
    var pkg = this.resolver.getStrictResolvedPattern(depPattern);
    var ref = pkg._reference;
    invariant(ref, 'expected reference');

    //
    for (var i = info.parts.length; i >= 0; i--) {
      var checkParts = info.parts.slice(0, i).concat(pkg.name);
      var checkKey = this.implodeKey(checkParts);
      var existing = this.tree.get(checkKey);
      if (existing) {
        return existing;
      }
    }

    return null;
  };

  /**
   * Find the highest position we can hoist this module to.
   */

  PackageHoister.prototype.getNewParts = function getNewParts(key, info, parts) {
    var _this2 = this;

    var stepUp = false;

    var highestHoistingPoint = this.nohoistResolver.highestHoistingPoint(info) || 0;
    var fullKey = this.implodeKey(parts);
    var stack = []; // stack of removed parts
    var name = parts.pop();

    if (info.isNohoist) {
      info.addHistory(`Marked as nohoist, will not be hoisted above '${parts[highestHoistingPoint]}'`);
    }

    for (var i = parts.length - 1; i >= highestHoistingPoint; i--) {
      var checkParts = parts.slice(0, i).concat(name);
      var checkKey = this.implodeKey(checkParts);
      info.addHistory(`Looked at ${checkKey} for a match`);

      var existing = this.tree.get(checkKey);

      if (existing) {
        if (existing.loc === info.loc) {
          // switch to non ignored if earlier deduped version was ignored (must be compatible)
          if (!existing.isRequired && info.isRequired) {
            existing.addHistory(`Deduped ${fullKey} to this item, marking as required`);
            existing.isRequired = true;
          } else {
            existing.addHistory(`Deduped ${fullKey} to this item`);
          }

          return { parts: checkParts, duplicate: true };
        } else {
          // everything above will be shadowed and this is a conflict
          info.addHistory(`Found a collision at ${checkKey}`);
          break;
        }
      }

      var existingTaint = this.taintedKeys.get(checkKey);
      if (existingTaint && existingTaint.loc !== info.loc) {
        info.addHistory(`Broken by ${checkKey}`);
        break;
      }
    }

    var peerDependencies = (0, (_keys || _load_keys()).default)(info.pkg.peerDependencies || {});

    // remove redundant parts that wont collide
    hoistLoop: while (parts.length > highestHoistingPoint) {
      // we must not hoist a package higher than its peer dependencies
      for (var _iterator6 = peerDependencies, _isArray6 = Array.isArray(_iterator6), _i6 = 0, _iterator6 = _isArray6 ? _iterator6 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator6);;) {
        var _ref11;

        if (_isArray6) {
          if (_i6 >= _iterator6.length) break;
          _ref11 = _iterator6[_i6++];
        } else {
          _i6 = _iterator6.next();
          if (_i6.done) break;
          _ref11 = _i6.value;
        }

        var peerDependency = _ref11;

        var _checkParts2 = parts.concat(peerDependency);
        var _checkKey2 = this.implodeKey(_checkParts2);
        info.addHistory(`Looked at ${_checkKey2} for a peer dependency match`);

        var _existing2 = this.tree.get(_checkKey2);

        if (_existing2) {
          info.addHistory(`Found a peer dependency requirement at ${_checkKey2}`);
          break hoistLoop;
        }
      }

      var _checkParts = parts.concat(name);
      var _checkKey = this.implodeKey(_checkParts);

      //
      var _existing = this.tree.get(_checkKey);
      if (_existing) {
        stepUp = true;
        break;
      }

      // check if we're trying to hoist ourselves to a previously unflattened module key,
      // this will result in a conflict and we'll need to move ourselves up
      if (key !== _checkKey && this.taintedKeys.has(_checkKey)) {
        stepUp = true;
        break;
      }

      //
      stack.push(parts.pop());
    }

    //
    parts.push(name);

    //
    var isValidPosition = function isValidPosition(parts) {
      // nohoist package can't be hoisted to the "root"
      if (parts.length <= highestHoistingPoint) {
        return false;
      }
      var key = _this2.implodeKey(parts);
      var existing = _this2.tree.get(key);
      if (existing && existing.loc === info.loc) {
        return true;
      }

      // ensure there's no taint or the taint is us
      var existingTaint = _this2.taintedKeys.get(key);
      if (existingTaint && existingTaint.loc !== info.loc) {
        return false;
      }

      return true;
    };

    // we need to special case when we attempt to hoist to the top level as the `existing` logic
    // wont be hit in the above `while` loop and we could conflict
    if (!isValidPosition(parts)) {
      stepUp = true;
    }

    // sometimes we need to step up to a parent module to install ourselves
    while (stepUp && stack.length) {
      info.addHistory(`Stepping up from ${this.implodeKey(parts)}`);

      parts.pop(); // remove `name`
      parts.push(stack.pop(), name);

      if (isValidPosition(parts)) {
        info.addHistory(`Found valid position ${this.implodeKey(parts)}`);
        stepUp = false;
      }
    }

    return { parts, duplicate: false };
  };

  /**
   * Hoist all seeded patterns to their highest positions.
   */

  PackageHoister.prototype.hoist = function hoist(info) {
    var oldKey = info.key,
        rawParts = info.parts;

    // remove this item from the `tree` map so we can ignore it

    this.tree.delete(oldKey);

    var _getNewParts = this.getNewParts(oldKey, info, rawParts.slice()),
        parts = _getNewParts.parts,
        duplicate = _getNewParts.duplicate;

    var newKey = this.implodeKey(parts);
    if (duplicate) {
      info.addHistory(`Satisfied from above by ${newKey}`);
      this.declareRename(info, rawParts, parts);
      this.updateHoistHistory(this.nohoistResolver._originalPath(info), this.implodeKey(parts));
      return;
    }

    // update to the new key
    if (oldKey === newKey) {
      info.addHistory(`Didn't hoist - see reason above`);
      this.setKey(info, oldKey, rawParts);
      return;
    }

    //
    this.declareRename(info, rawParts, parts);
    this.setKey(info, newKey, parts);
  };

  /**
   * Declare that a module has been hoisted and update our internal references.
   */

  PackageHoister.prototype.declareRename = function declareRename(info, oldParts, newParts) {
    // go down the tree from our new position reserving our name
    this.taintParents(info, oldParts.slice(0, -1), newParts.length - 1);
  };

  /**
   * Crawl upwards through a list of ancestry parts and taint a package name.
   */

  PackageHoister.prototype.taintParents = function taintParents(info, processParts, start) {
    for (var i = start; i < processParts.length; i++) {
      var _parts = processParts.slice(0, i).concat(info.pkg.name);
      var key = this.implodeKey(_parts);

      if (this.taintKey(key, info)) {
        info.addHistory(`Tainted ${key} to prevent collisions`);
      }
    }
  };

  PackageHoister.prototype.updateHoistHistory = function updateHoistHistory(fromPath, toKey) {
    var info = this.tree.get(toKey);
    invariant(info, `expect to find hoist-to ${toKey}`);
    info.previousPaths.push(fromPath);
  };

  /**
   * Update the key of a module and update our references.
   */

  PackageHoister.prototype.setKey = function setKey(info, newKey, parts) {
    var oldKey = info.key;

    info.key = newKey;
    info.parts = parts;
    this.tree.set(newKey, info);

    if (oldKey === newKey) {
      return;
    }

    var fromInfo = this.tree.get(newKey);
    invariant(fromInfo, `expect to find hoist-from ${newKey}`);
    info.previousPaths.push(this.nohoistResolver._originalPath(fromInfo));
    info.addHistory(`New position = ${newKey}`);
  };

  /**
   * Perform a prepass and if there's multiple versions of the same package, hoist the one with
   * the most dependents to the top.
   */

  PackageHoister.prototype.prepass = function prepass(patterns) {
    var _this3 = this;

    patterns = this.resolver.dedupePatterns(patterns).sort();

    var visited = new (_map || _load_map()).default();

    var occurences = {};

    // visitor to be used inside add() to mark occurences of packages
    var visitAdd = function visitAdd(pkg, ancestry, pattern) {
      var versions = occurences[pkg.name] = occurences[pkg.name] || {};
      var version = versions[pkg.version] = versions[pkg.version] || {
        occurences: new (_set || _load_set()).default(),
        pattern
      };

      if (ancestry.length) {
        version.occurences.add(ancestry[ancestry.length - 1]);
      }
    };

    // add an occurring package to the above data structure
    var add = function add(pattern, ancestry, ancestryPatterns) {
      var pkg = _this3.resolver.getStrictResolvedPattern(pattern);
      if (ancestry.indexOf(pkg) >= 0) {
        // prevent recursive dependencies
        return;
      }

      var visitedPattern = visited.get(pattern);

      if (visitedPattern) {
        // if a package has been visited before, simply increment occurrences of packages
        // like last time this package was visited
        visitedPattern.forEach(function (visitPkg) {
          visitAdd(visitPkg.pkg, visitPkg.ancestry, visitPkg.pattern);
        });

        visitAdd(pkg, ancestry, pattern);

        return;
      }

      var ref = pkg._reference;
      invariant(ref, 'expected reference');

      visitAdd(pkg, ancestry, pattern);

      for (var _iterator7 = ref.dependencies, _isArray7 = Array.isArray(_iterator7), _i7 = 0, _iterator7 = _isArray7 ? _iterator7 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator7);;) {
        var _ref12;

        if (_isArray7) {
          if (_i7 >= _iterator7.length) break;
          _ref12 = _iterator7[_i7++];
        } else {
          _i7 = _iterator7.next();
          if (_i7.done) break;
          _ref12 = _i7.value;
        }

        var depPattern = _ref12;

        var depAncestry = ancestry.concat(pkg);
        var depAncestryPatterns = ancestryPatterns.concat(depPattern);
        add(depPattern, depAncestry, depAncestryPatterns);
      }

      visitedPattern = visited.get(pattern) || [];
      visited.set(pattern, visitedPattern);
      visitedPattern.push({ pkg, ancestry, pattern });

      ancestryPatterns.forEach(function (ancestryPattern) {
        var visitedAncestryPattern = visited.get(ancestryPattern);
        if (visitedAncestryPattern) {
          visitedAncestryPattern.push({ pkg, ancestry, pattern });
        }
      });
    };

    // get a list of root package names since we can't hoist other dependencies to these spots!
    var rootPackageNames = new (_set || _load_set()).default();
    for (var _iterator8 = patterns, _isArray8 = Array.isArray(_iterator8), _i8 = 0, _iterator8 = _isArray8 ? _iterator8 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator8);;) {
      var _ref13;

      if (_isArray8) {
        if (_i8 >= _iterator8.length) break;
        _ref13 = _iterator8[_i8++];
      } else {
        _i8 = _iterator8.next();
        if (_i8.done) break;
        _ref13 = _i8.value;
      }

      var _pattern4 = _ref13;

      var _pkg2 = this.resolver.getStrictResolvedPattern(_pattern4);
      rootPackageNames.add(_pkg2.name);
      add(_pattern4, [], []);
    }

    for (var _iterator9 = (0, (_keys || _load_keys()).default)(occurences).sort(), _isArray9 = Array.isArray(_iterator9), _i9 = 0, _iterator9 = _isArray9 ? _iterator9 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator9);;) {
      var _ref14;

      if (_isArray9) {
        if (_i9 >= _iterator9.length) break;
        _ref14 = _iterator9[_i9++];
      } else {
        _i9 = _iterator9.next();
        if (_i9.done) break;
        _ref14 = _i9.value;
      }

      var _packageName = _ref14;

      var versionOccurences = occurences[_packageName];
      var versions = (0, (_keys || _load_keys()).default)(versionOccurences);

      if (versions.length === 1) {
        // only one package type so we'll hoist this to the top anyway
        continue;
      }

      if (this.tree.get(_packageName)) {
        // a transitive dependency of a previously hoisted dependency exists
        continue;
      }

      if (rootPackageNames.has(_packageName)) {
        // can't replace top level packages
        continue;
      }

      var mostOccurenceCount = void 0;
      var mostOccurencePattern = void 0;
      for (var _iterator10 = (0, (_keys || _load_keys()).default)(versionOccurences).sort(), _isArray10 = Array.isArray(_iterator10), _i10 = 0, _iterator10 = _isArray10 ? _iterator10 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator10);;) {
        var _ref15;

        if (_isArray10) {
          if (_i10 >= _iterator10.length) break;
          _ref15 = _iterator10[_i10++];
        } else {
          _i10 = _iterator10.next();
          if (_i10.done) break;
          _ref15 = _i10.value;
        }

        var _version = _ref15;
        var _versionOccurences$_v = versionOccurences[_version],
            _occurences = _versionOccurences$_v.occurences,
            _pattern5 = _versionOccurences$_v.pattern;

        var occurenceCount = _occurences.size;

        if (!mostOccurenceCount || occurenceCount > mostOccurenceCount) {
          mostOccurenceCount = occurenceCount;
          mostOccurencePattern = _pattern5;
        }
      }
      invariant(mostOccurencePattern, 'expected most occurring pattern');
      invariant(mostOccurenceCount, 'expected most occurring count');

      // only hoist this module if it occured more than once
      if (mostOccurenceCount > 1) {
        this._seed(mostOccurencePattern, { isDirectRequire: false });
      }
    }
  };

  PackageHoister.prototype.markShallowWorkspaceEntries = function markShallowWorkspaceEntries() {
    var _this4 = this;

    var targetWorkspace = this.config.focusedWorkspaceName;
    var targetHoistManifest = this.tree.get(targetWorkspace);
    invariant(targetHoistManifest, `targetHoistManifest from ${targetWorkspace} missing`);

    //dedupe with a set
    var dependentWorkspaces = (0, (_from || _load_from()).default)(new (_set || _load_set()).default(this._getDependentWorkspaces(targetHoistManifest)));

    var entries = (0, (_from || _load_from()).default)(this.tree);
    entries.forEach(function (_ref16) {
      var key = _ref16[0],
          info = _ref16[1];

      var splitPath = key.split('#');

      //mark the workspace and any un-hoisted dependencies it has for shallow installation
      var isShallowDependency = dependentWorkspaces.some(function (w) {
        if (splitPath[0] !== w) {
          //entry is not related to the workspace
          return false;
        }
        if (!splitPath[1]) {
          //entry is the workspace
          return true;
        }
        //don't bother marking dev dependencies or nohoist packages for shallow installation
        var treeEntry = _this4.tree.get(w);
        invariant(treeEntry, 'treeEntry is not defined for ' + w);
        var pkg = treeEntry.pkg;
        return !info.isNohoist && (!pkg.devDependencies || !(splitPath[1] in pkg.devDependencies));
      });

      if (isShallowDependency) {
        info.shallowPaths = [null];
        return;
      }

      //if package foo is at TARGET_WORKSPACE/node_modules/foo, the hoisted version of foo
      //should be installed under each shallow workspace that uses it
      //(unless that workspace has its own version of foo, in which case that should be installed)
      if (splitPath.length !== 2 || splitPath[0] !== targetWorkspace) {
        return;
      }
      var unhoistedDependency = splitPath[1];
      var unhoistedInfo = _this4.tree.get(unhoistedDependency);
      if (!unhoistedInfo) {
        return;
      }
      dependentWorkspaces.forEach(function (w) {
        if (_this4._packageDependsOnHoistedPackage(w, unhoistedDependency, false)) {
          unhoistedInfo.shallowPaths.push(w);
        }
      });
    });
  };

  PackageHoister.prototype._getDependentWorkspaces = function _getDependentWorkspaces(parent) {
    var _this5 = this;

    var allowDevDeps = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : true;
    var alreadySeen = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : new (_set || _load_set()).default();

    var parentName = parent.pkg.name;
    if (alreadySeen.has(parentName)) {
      return [];
    }

    alreadySeen.add(parentName);
    invariant(this.workspaceLayout, 'missing workspaceLayout');
    var _workspaceLayout = this.workspaceLayout,
        virtualManifestName = _workspaceLayout.virtualManifestName,
        workspaces = _workspaceLayout.workspaces;


    var directDependencies = [];
    var ignored = [];
    (0, (_keys || _load_keys()).default)(workspaces).forEach(function (workspace) {
      if (alreadySeen.has(workspace) || workspace === virtualManifestName) {
        return;
      }

      //skip a workspace if a different version of it is already being installed under the parent workspace
      var info = _this5.tree.get(`${parentName}#${workspace}`);
      if (info) {
        var workspaceVersion = workspaces[workspace].manifest.version;
        if (info.isNohoist && info.originalParentPath.startsWith(`/${WS_ROOT_ALIAS}/${parentName}`) && info.pkg.version === workspaceVersion) {
          //nohoist installations are exceptions
          directDependencies.push(info.key);
        } else {
          ignored.push(workspace);
        }
        return;
      }

      var searchPath = `/${WS_ROOT_ALIAS}/${parentName}`;
      info = _this5.tree.get(workspace);
      invariant(info, 'missing workspace tree entry ' + workspace);
      if (!info.previousPaths.some(function (p) {
        return p.startsWith(searchPath);
      })) {
        return;
      }
      if (allowDevDeps || !parent.pkg.devDependencies || !(workspace in parent.pkg.devDependencies)) {
        directDependencies.push(workspace);
      }
    });

    var nested = directDependencies.map(function (d) {
      var dependencyEntry = _this5.tree.get(d);
      invariant(dependencyEntry, 'missing dependencyEntry ' + d);
      return _this5._getDependentWorkspaces(dependencyEntry, false, alreadySeen);
    });
    nested = [].concat.apply([], nested); //flatten

    var directDependencyNames = directDependencies.map(function (d) {
      return d.split('#').slice(-1)[0];
    });

    return directDependencyNames.concat(nested).filter(function (w) {
      return ignored.indexOf(w) === -1;
    });
  };

  PackageHoister.prototype._packageDependsOnHoistedPackage = function _packageDependsOnHoistedPackage(p, hoisted) {
    var _this6 = this;

    var checkDevDeps = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : true;
    var checked = arguments.length > 3 && arguments[3] !== undefined ? arguments[3] : new (_set || _load_set()).default();

    //don't check the same package more than once, and ignore any package that has its own version of hoisted
    if (checked.has(p) || this.tree.has(`${p}#${hoisted}`)) {
      return false;
    }
    checked.add(p);
    var info = this.tree.get(p);
    if (!info) {
      return false;
    }

    var pkg = info.pkg;
    if (!pkg) {
      return false;
    }

    var deps = [];
    if (pkg.dependencies) {
      deps = deps.concat((0, (_keys || _load_keys()).default)(pkg.dependencies));
    }
    if (checkDevDeps && pkg.devDependencies) {
      deps = deps.concat((0, (_keys || _load_keys()).default)(pkg.devDependencies));
    }

    if (deps.indexOf(hoisted) !== -1) {
      return true;
    }
    return deps.some(function (dep) {
      return _this6._packageDependsOnHoistedPackage(dep, hoisted, false, checked);
    });
  };

  /**
   * Produce a flattened list of module locations and manifests.
   */

  PackageHoister.prototype.init = function init() {
    var _this7 = this;

    var flatTree = [];

    //

    var _loop2 = function _loop2(key, info) {
      // decompress the location and push it to the flat tree. this path could be made
      var parts = [];
      var keyParts = key.split('#');
      var isWorkspaceEntry = _this7.workspaceLayout && keyParts[0] === _this7.workspaceLayout.virtualManifestName;

      // Don't add the virtual manifest (keyParts.length === 1)
      // or ws childs which were not hoisted to the root (keyParts.length === 2).
      // If a ws child was hoisted its key would not contain the virtual manifest name
      if (isWorkspaceEntry && keyParts.length <= 2) {
        return 'continue';
      }

      for (var i = 0; i < keyParts.length; i++) {
        var _key = keyParts.slice(0, i + 1).join('#');
        var hoisted = _this7.tree.get(_key);
        invariant(hoisted, `expected hoisted manifest for "${_key}"`);
        parts.push(_this7.config.getFolder(hoisted.pkg));
        parts.push(keyParts[i]);
      }

      // Check if the destination is pointing to a sub folder of the virtualManifestName
      // e.g. _project_/node_modules/workspace-aggregator-123456/node_modules/workspaceChild/node_modules/dependency
      // This probably happened because the hoister was not able to hoist the workspace child to the root
      // So we have to change the folder to the workspace package location
      if (_this7.workspaceLayout && isWorkspaceEntry) {
        var wspPkg = _this7.workspaceLayout.workspaces[keyParts[1]];
        invariant(wspPkg, `expected workspace package to exist for "${keyParts[1]}"`);
        parts.splice(0, 4, wspPkg.loc);
      } else {
        if (_this7.config.modulesFolder) {
          // remove the first part which will be the folder name and replace it with a
          // hardcoded modules folder
          parts.splice(0, 1, _this7.config.modulesFolder);
        } else {
          // first part will be the registry-specific module folder
          parts.splice(0, 0, _this7.config.lockfileFolder);
        }
      }

      var shallowLocs = [];
      info.shallowPaths.forEach(function (shallowPath) {
        var shallowCopyParts = parts.slice();
        shallowCopyParts[0] = _this7.config.cwd;
        if (_this7.config.modulesFolder) {
          //add back the module folder name for the shallow installation
          var treeEntry = _this7.tree.get(keyParts[0]);
          invariant(treeEntry, 'expected treeEntry for ' + keyParts[0]);
          var moduleFolderName = _this7.config.getFolder(treeEntry.pkg);
          shallowCopyParts.splice(1, 0, moduleFolderName);
        }

        if (shallowPath) {
          var targetWorkspace = _this7.config.focusedWorkspaceName;
          var _treeEntry = _this7.tree.get(`${targetWorkspace}#${shallowPath}`) || _this7.tree.get(shallowPath);
          invariant(_treeEntry, 'expected treeEntry for ' + shallowPath);
          var _moduleFolderName = _this7.config.getFolder(_treeEntry.pkg);
          shallowCopyParts.splice(1, 0, _moduleFolderName, shallowPath);
        }
        shallowLocs.push(path.join.apply(path, shallowCopyParts));
      });

      var loc = path.join.apply(path, parts);
      flatTree.push([loc, info]);
      shallowLocs.forEach(function (shallowLoc) {
        var newManifest = (0, (_extends2 || _load_extends()).default)({}, info, { isShallow: true });
        flatTree.push([shallowLoc, newManifest]);
      });
    };

    for (var _iterator11 = this.tree.entries(), _isArray11 = Array.isArray(_iterator11), _i11 = 0, _iterator11 = _isArray11 ? _iterator11 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator11);;) {
      var _ref18;

      if (_isArray11) {
        if (_i11 >= _iterator11.length) break;
        _ref18 = _iterator11[_i11++];
      } else {
        _i11 = _iterator11.next();
        if (_i11.done) break;
        _ref18 = _i11.value;
      }

      var _ref17 = _ref18;
      var key = _ref17[0];
      var info = _ref17[1];

      var _ret2 = _loop2(key, info);

      if (_ret2 === 'continue') continue;
    }

    // remove ignored modules from the tree
    var visibleFlatTree = [];
    for (var _iterator12 = flatTree, _isArray12 = Array.isArray(_iterator12), _i12 = 0, _iterator12 = _isArray12 ? _iterator12 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator12);;) {
      var _ref20;

      if (_isArray12) {
        if (_i12 >= _iterator12.length) break;
        _ref20 = _iterator12[_i12++];
      } else {
        _i12 = _iterator12.next();
        if (_i12.done) break;
        _ref20 = _i12.value;
      }

      var _ref19 = _ref20;
      var loc = _ref19[0];
      var info = _ref19[1];

      var ref = info.pkg._reference;
      invariant(ref, 'expected reference');
      if (!info.isRequired) {
        info.addHistory('Deleted as this module was ignored');
      } else {
        visibleFlatTree.push([loc, info]);
      }
    }
    return visibleFlatTree;
  };

  return PackageHoister;
}();

exports.default = PackageHoister;


var WS_ROOT_ALIAS = '_project_';

var NohoistResolver = exports.NohoistResolver = function () {
  function NohoistResolver(config, resolver) {
    var _this8 = this;

    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, NohoistResolver);

    this.initNohoist = function (info, parent) {
      var parentNohoistList = void 0;
      var originalParentPath = info.originalParentPath;

      if (parent) {
        parentNohoistList = parent.nohoistList;
        originalParentPath = _this8._originalPath(parent);
      } else {
        invariant(_this8._isTopPackage(info), `${info.key} doesn't have parent nor a top package`);
        if (info.pkg.name !== _this8._wsRootPackageName) {
          parentNohoistList = _this8._wsRootNohoistList;
          originalParentPath = _this8._wsRootPackageName || '';
        }
      }

      info.originalParentPath = originalParentPath;
      var nohoistList = _this8._extractNohoistList(info.pkg, _this8._originalPath(info)) || [];
      if (parentNohoistList) {
        nohoistList = nohoistList.concat(parentNohoistList);
      }
      info.nohoistList = nohoistList.length > 0 ? nohoistList : null;
      info.isNohoist = _this8._isNohoist(info);
    };

    this.highestHoistingPoint = function (info) {
      return info.isNohoist && info.parts.length > 1 ? 1 : null;
    };

    this._isNohoist = function (info) {
      if (_this8._isTopPackage(info)) {
        return false;
      }
      if (info.nohoistList && info.nohoistList.length > 0 && (_micromatch || _load_micromatch()).default.any(_this8._originalPath(info), info.nohoistList)) {
        return true;
      }
      if (_this8._config.plugnplayEnabled) {
        return true;
      }
      return false;
    };

    this._isRootPackage = function (pkg) {
      return pkg.name === _this8._wsRootPackageName;
    };

    this._originalPath = function (info) {
      return _this8._makePath(info.originalParentPath, info.pkg.name);
    };

    this._isTopPackage = function (info) {
      var parentParts = info.parts.slice(0, -1);
      var result = !parentParts || parentParts.length <= 0 || parentParts.length === 1 && parentParts[0] === _this8._wsRootPackageName;
      return result;
    };

    this._isLink = function (info) {
      return info.pkg._remote != null && LINK_TYPES.has(info.pkg._remote.type);
    };

    this._extractNohoistList = function (pkg, pathPrefix) {
      var nohoistList = void 0;
      var ws = _this8._config.getWorkspaces(pkg);

      if (ws && ws.nohoist) {
        nohoistList = ws.nohoist.map(function (p) {
          return _this8._makePath(pathPrefix, p);
        });
      }
      return nohoistList;
    };

    this._resolver = resolver;
    this._config = config;
    if (resolver.workspaceLayout) {
      this._wsRootPackageName = resolver.workspaceLayout.virtualManifestName;

      var _resolver$workspaceLa = resolver.workspaceLayout.getWorkspaceManifest(this._wsRootPackageName),
          manifest = _resolver$workspaceLa.manifest;

      this._wsRootNohoistList = this._extractNohoistList(manifest, manifest.name);
    }
  }

  /**
   * examine the top level packages to find the root package
   */


  /**
   * find the highest hoisting point for the given HoistManifest.
   * algorithm: a nohoist package should never be hoisted beyond the top of its branch, i.e.
   * the first element of its parts. Therefore the highest possible hoisting index is 1,
   * unless the package has only 1 part (itself), in such case returns null just like any hoisted package
   *
   */

  // private functions


  NohoistResolver.prototype._makePath = function _makePath() {
    var _this9 = this;

    for (var _len = arguments.length, args = Array(_len), _key2 = 0; _key2 < _len; _key2++) {
      args[_key2] = arguments[_key2];
    }

    var parts = args.map(function (s) {
      return s === _this9._wsRootPackageName ? WS_ROOT_ALIAS : s;
    });
    var result = parts.join('/');
    return result[0] === '/' ? result : '/' + result;
  };

  // extract nohoist from package.json then prefix them with branch path
  // so we can matched against the branch tree ("originalPath") later


  return NohoistResolver;
}();

/***/ 
