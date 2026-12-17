// yarn@1.22.22 lib/cli.js - webpack module 303

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});

var _asyncToGenerator2;

function _load_asyncToGenerator() {
  return _asyncToGenerator2 = _interopRequireDefault(require("./2.js"));
}

var _getIterator2;

function _load_getIterator() {
  return _getIterator2 = _interopRequireDefault(require("./4.js"));
}

var _promise;

function _load_promise() {
  return _promise = _interopRequireDefault(require("./7.js"));
}

var _set;

function _load_set() {
  return _set = _interopRequireDefault(require("./16.js"));
}

var _classCallCheck2;

function _load_classCallCheck() {
  return _classCallCheck2 = _interopRequireDefault(require("./3.js"));
}

var _index;

function _load_index() {
  return _index = require("./75.js");
}

var _packageRequest;

function _load_packageRequest() {
  return _packageRequest = _interopRequireDefault(require("./117.js"));
}

var _normalizePattern2;

function _load_normalizePattern() {
  return _normalizePattern2 = require("./52.js");
}

var _requestManager;

function _load_requestManager() {
  return _requestManager = _interopRequireDefault(require("./315.js"));
}

var _blockingQueue;

function _load_blockingQueue() {
  return _blockingQueue = _interopRequireDefault(require("./157.js"));
}

var _lockfile;

function _load_lockfile() {
  return _lockfile = _interopRequireDefault(require("./25.js"));
}

var _map;

function _load_map() {
  return _map = _interopRequireDefault(require("./51.js"));
}

var _workspaceLayout;

function _load_workspaceLayout() {
  return _workspaceLayout = _interopRequireDefault(require("./87.js"));
}

var _resolutionMap;

function _load_resolutionMap() {
  return _resolutionMap = _interopRequireDefault(require("./201.js"));
}

var _resolutionMap2;

function _load_resolutionMap2() {
  return _resolutionMap2 = require("./201.js");
}

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var invariant = require("./15.js");

var semver = require("./27.js");

var PackageResolver = function () {
  function PackageResolver(config, lockfile) {
    var resolutionMap = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : new (_resolutionMap || _load_resolutionMap()).default(config);
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, PackageResolver);

    this.patternsByPackage = (0, (_map || _load_map()).default)();
    this.fetchingPatterns = new (_set || _load_set()).default();
    this.fetchingQueue = new (_blockingQueue || _load_blockingQueue()).default('resolver fetching');
    this.patterns = (0, (_map || _load_map()).default)();
    this.resolutionMap = resolutionMap;
    this.usedRegistries = new (_set || _load_set()).default();
    this.flat = false;

    this.reporter = config.reporter;
    this.lockfile = lockfile;
    this.config = config;
    this.delayedResolveQueue = [];
  }

  // whether the dependency graph will be flattened


  // list of registries that have been used in this resolution


  // activity monitor


  // patterns we've already resolved or are in the process of resolving


  // TODO


  // manages and throttles json api http requests


  // list of patterns associated with a package


  // lockfile instance which we can use to retrieve version info


  // a map of dependency patterns to packages


  // reporter instance, abstracts out display logic


  // environment specific config methods and options


  // list of packages need to be resolved later (they found a matching version in the
  // resolver, but better matches can still arrive later in the resolve process)


  /**
   * TODO description
   */

  PackageResolver.prototype.isNewPattern = function isNewPattern(pattern) {
    return !!this.patterns[pattern].fresh;
  };

  PackageResolver.prototype.updateManifest = function updateManifest(ref, newPkg) {
    // inherit fields
    var oldPkg = this.patterns[ref.patterns[0]];
    newPkg._reference = ref;
    newPkg._remote = ref.remote;
    newPkg.name = oldPkg.name;
    newPkg.fresh = oldPkg.fresh;
    newPkg.prebuiltVariants = oldPkg.prebuiltVariants;

    // update patterns
    for (var _iterator = ref.patterns, _isArray = Array.isArray(_iterator), _i = 0, _iterator = _isArray ? _iterator : (0, (_getIterator2 || _load_getIterator()).default)(_iterator);;) {
      var _ref;

      if (_isArray) {
        if (_i >= _iterator.length) break;
        _ref = _iterator[_i++];
      } else {
        _i = _iterator.next();
        if (_i.done) break;
        _ref = _i.value;
      }

      var pattern = _ref;

      this.patterns[pattern] = newPkg;
    }

    return (_promise || _load_promise()).default.resolve();
  };

  PackageResolver.prototype.updateManifests = function updateManifests(newPkgs) {
    for (var _iterator2 = newPkgs, _isArray2 = Array.isArray(_iterator2), _i2 = 0, _iterator2 = _isArray2 ? _iterator2 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator2);;) {
      var _ref2;

      if (_isArray2) {
        if (_i2 >= _iterator2.length) break;
        _ref2 = _iterator2[_i2++];
      } else {
        _i2 = _iterator2.next();
        if (_i2.done) break;
        _ref2 = _i2.value;
      }

      var newPkg = _ref2;

      if (newPkg._reference) {
        for (var _iterator3 = newPkg._reference.patterns, _isArray3 = Array.isArray(_iterator3), _i3 = 0, _iterator3 = _isArray3 ? _iterator3 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator3);;) {
          var _ref3;

          if (_isArray3) {
            if (_i3 >= _iterator3.length) break;
            _ref3 = _iterator3[_i3++];
          } else {
            _i3 = _iterator3.next();
            if (_i3.done) break;
            _ref3 = _i3.value;
          }

          var pattern = _ref3;

          var oldPkg = this.patterns[pattern];
          newPkg.prebuiltVariants = oldPkg.prebuiltVariants;

          this.patterns[pattern] = newPkg;
        }
      }
    }

    return (_promise || _load_promise()).default.resolve();
  };

  /**
   * Given a list of patterns, dedupe them to a list of unique patterns.
   */

  PackageResolver.prototype.dedupePatterns = function dedupePatterns(patterns) {
    var deduped = [];
    var seen = new (_set || _load_set()).default();

    for (var _iterator4 = patterns, _isArray4 = Array.isArray(_iterator4), _i4 = 0, _iterator4 = _isArray4 ? _iterator4 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator4);;) {
      var _ref4;

      if (_isArray4) {
        if (_i4 >= _iterator4.length) break;
        _ref4 = _iterator4[_i4++];
      } else {
        _i4 = _iterator4.next();
        if (_i4.done) break;
        _ref4 = _i4.value;
      }

      var pattern = _ref4;

      var _info = this.getResolvedPattern(pattern);
      if (seen.has(_info)) {
        continue;
      }

      seen.add(_info);
      deduped.push(pattern);
    }

    return deduped;
  };

  /**
   * Get a list of all manifests by topological order.
   */

  PackageResolver.prototype.getTopologicalManifests = function getTopologicalManifests(seedPatterns) {
    var _this = this;

    var pkgs = new (_set || _load_set()).default();
    var skip = new (_set || _load_set()).default();

    var add = function add(seedPatterns) {
      for (var _iterator5 = seedPatterns, _isArray5 = Array.isArray(_iterator5), _i5 = 0, _iterator5 = _isArray5 ? _iterator5 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator5);;) {
        var _ref5;

        if (_isArray5) {
          if (_i5 >= _iterator5.length) break;
          _ref5 = _iterator5[_i5++];
        } else {
          _i5 = _iterator5.next();
          if (_i5.done) break;
          _ref5 = _i5.value;
        }

        var pattern = _ref5;

        var pkg = _this.getStrictResolvedPattern(pattern);
        if (skip.has(pkg)) {
          continue;
        }

        var ref = pkg._reference;
        invariant(ref, 'expected reference');
        skip.add(pkg);
        add(ref.dependencies);
        pkgs.add(pkg);
      }
    };

    add(seedPatterns);

    return pkgs;
  };

  /**
   * Get a list of all manifests by level sort order.
   */

  PackageResolver.prototype.getLevelOrderManifests = function getLevelOrderManifests(seedPatterns) {
    var _this2 = this;

    var pkgs = new (_set || _load_set()).default();
    var skip = new (_set || _load_set()).default();

    var add = function add(seedPatterns) {
      var refs = [];

      for (var _iterator6 = seedPatterns, _isArray6 = Array.isArray(_iterator6), _i6 = 0, _iterator6 = _isArray6 ? _iterator6 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator6);;) {
        var _ref6;

        if (_isArray6) {
          if (_i6 >= _iterator6.length) break;
          _ref6 = _iterator6[_i6++];
        } else {
          _i6 = _iterator6.next();
          if (_i6.done) break;
          _ref6 = _i6.value;
        }

        var pattern = _ref6;

        var pkg = _this2.getStrictResolvedPattern(pattern);
        if (skip.has(pkg)) {
          continue;
        }

        var ref = pkg._reference;
        invariant(ref, 'expected reference');

        refs.push(ref);
        skip.add(pkg);
        pkgs.add(pkg);
      }

      for (var _iterator7 = refs, _isArray7 = Array.isArray(_iterator7), _i7 = 0, _iterator7 = _isArray7 ? _iterator7 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator7);;) {
        var _ref7;

        if (_isArray7) {
          if (_i7 >= _iterator7.length) break;
          _ref7 = _iterator7[_i7++];
        } else {
          _i7 = _iterator7.next();
          if (_i7.done) break;
          _ref7 = _i7.value;
        }

        var ref = _ref7;

        add(ref.dependencies);
      }
    };

    add(seedPatterns);

    return pkgs;
  };

  /**
   * Get a list of all package names in the dependency graph.
   */

  PackageResolver.prototype.getAllDependencyNamesByLevelOrder = function getAllDependencyNamesByLevelOrder(seedPatterns) {
    var names = new (_set || _load_set()).default();
    for (var _iterator8 = this.getLevelOrderManifests(seedPatterns), _isArray8 = Array.isArray(_iterator8), _i8 = 0, _iterator8 = _isArray8 ? _iterator8 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator8);;) {
      var _ref9;

      if (_isArray8) {
        if (_i8 >= _iterator8.length) break;
        _ref9 = _iterator8[_i8++];
      } else {
        _i8 = _iterator8.next();
        if (_i8.done) break;
        _ref9 = _i8.value;
      }

      var _ref8 = _ref9;
      var _name = _ref8.name;

      names.add(_name);
    }
    return names;
  };

  /**
   * Retrieve all the package info stored for this package name.
   */

  PackageResolver.prototype.getAllInfoForPackageName = function getAllInfoForPackageName(name) {
    var patterns = this.patternsByPackage[name] || [];
    return this.getAllInfoForPatterns(patterns);
  };

  /**
   * Retrieve all the package info stored for a list of patterns.
   */

  PackageResolver.prototype.getAllInfoForPatterns = function getAllInfoForPatterns(patterns) {
    var infos = [];
    var seen = new (_set || _load_set()).default();

    for (var _iterator9 = patterns, _isArray9 = Array.isArray(_iterator9), _i9 = 0, _iterator9 = _isArray9 ? _iterator9 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator9);;) {
      var _ref10;

      if (_isArray9) {
        if (_i9 >= _iterator9.length) break;
        _ref10 = _iterator9[_i9++];
      } else {
        _i9 = _iterator9.next();
        if (_i9.done) break;
        _ref10 = _i9.value;
      }

      var pattern = _ref10;

      var _info2 = this.patterns[pattern];
      if (seen.has(_info2)) {
        continue;
      }

      seen.add(_info2);
      infos.push(_info2);
    }

    return infos;
  };

  /**
   * Get a flat list of all package info.
   */

  PackageResolver.prototype.getManifests = function getManifests() {
    var infos = [];
    var seen = new (_set || _load_set()).default();

    for (var pattern in this.patterns) {
      var _info3 = this.patterns[pattern];
      if (seen.has(_info3)) {
        continue;
      }

      infos.push(_info3);
      seen.add(_info3);
    }

    return infos;
  };

  /**
   * replace pattern in resolver, e.g. `name` is replaced with `name@^1.0.1`
   */


  PackageResolver.prototype.replacePattern = function replacePattern(pattern, newPattern) {
    var pkg = this.getResolvedPattern(pattern);
    invariant(pkg, `missing package ${pattern}`);
    var ref = pkg._reference;
    invariant(ref, 'expected package reference');
    ref.patterns = [newPattern];
    this.addPattern(newPattern, pkg);
    this.removePattern(pattern);
  };

  /**
   * Make all versions of this package resolve to it.
   */

  PackageResolver.prototype.collapseAllVersionsOfPackage = function collapseAllVersionsOfPackage(name, version) {
    var patterns = this.dedupePatterns(this.patternsByPackage[name]);
    return this.collapsePackageVersions(name, version, patterns);
  };

  /**
   * Make all given patterns resolve to version.
   */


  PackageResolver.prototype.collapsePackageVersions = function collapsePackageVersions(name, version, patterns) {
    var human = `${name}@${version}`;

    // get manifest that matches the version we're collapsing too
    var collapseToReference = void 0;
    var collapseToManifest = void 0;
    var collapseToPattern = void 0;
    for (var _iterator10 = patterns, _isArray10 = Array.isArray(_iterator10), _i10 = 0, _iterator10 = _isArray10 ? _iterator10 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator10);;) {
      var _ref11;

      if (_isArray10) {
        if (_i10 >= _iterator10.length) break;
        _ref11 = _iterator10[_i10++];
      } else {
        _i10 = _iterator10.next();
        if (_i10.done) break;
        _ref11 = _i10.value;
      }

      var pattern = _ref11;

      var _manifest = this.patterns[pattern];
      if (_manifest.version === version) {
        collapseToReference = _manifest._reference;
        collapseToManifest = _manifest;
        collapseToPattern = pattern;
        break;
      }
    }

    invariant(collapseToReference && collapseToManifest && collapseToPattern, `Couldn't find package manifest for ${human}`);

    for (var _iterator11 = patterns, _isArray11 = Array.isArray(_iterator11), _i11 = 0, _iterator11 = _isArray11 ? _iterator11 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator11);;) {
      var _ref12;

      if (_isArray11) {
        if (_i11 >= _iterator11.length) break;
        _ref12 = _iterator11[_i11++];
      } else {
        _i11 = _iterator11.next();
        if (_i11.done) break;
        _ref12 = _i11.value;
      }

      var _pattern = _ref12;

      // don't touch the pattern we're collapsing to
      if (_pattern === collapseToPattern) {
        continue;
      }

      // remove this pattern
      var ref = this.getStrictResolvedPattern(_pattern)._reference;
      invariant(ref, 'expected package reference');
      var refPatterns = ref.patterns.slice();
      ref.prune();

      // add pattern to the manifest we're collapsing to
      for (var _iterator12 = refPatterns, _isArray12 = Array.isArray(_iterator12), _i12 = 0, _iterator12 = _isArray12 ? _iterator12 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator12);;) {
        var _ref13;

        if (_isArray12) {
          if (_i12 >= _iterator12.length) break;
          _ref13 = _iterator12[_i12++];
        } else {
          _i12 = _iterator12.next();
          if (_i12.done) break;
          _ref13 = _i12.value;
        }

        var _pattern2 = _ref13;

        collapseToReference.addPattern(_pattern2, collapseToManifest);
      }
    }

    return collapseToPattern;
  };

  /**
   * TODO description
   */

  PackageResolver.prototype.addPattern = function addPattern(pattern, info) {
    this.patterns[pattern] = info;

    var byName = this.patternsByPackage[info.name] = this.patternsByPackage[info.name] || [];
    if (byName.indexOf(pattern) === -1) {
      byName.push(pattern);
    }
  };

  /**
   * TODO description
   */

  PackageResolver.prototype.removePattern = function removePattern(pattern) {
    var pkg = this.patterns[pattern];
    if (!pkg) {
      return;
    }

    var byName = this.patternsByPackage[pkg.name];
    if (!byName) {
      return;
    }

    byName.splice(byName.indexOf(pattern), 1);
    delete this.patterns[pattern];
  };

  /**
   * TODO description
   */

  PackageResolver.prototype.getResolvedPattern = function getResolvedPattern(pattern) {
    return this.patterns[pattern];
  };

  /**
   * TODO description
   */

  PackageResolver.prototype.getStrictResolvedPattern = function getStrictResolvedPattern(pattern) {
    var manifest = this.getResolvedPattern(pattern);
    invariant(manifest, 'expected manifest');
    return manifest;
  };

  /**
   * TODO description
   */

  PackageResolver.prototype.getExactVersionMatch = function getExactVersionMatch(name, version, manifest) {
    var patterns = this.patternsByPackage[name];
    if (!patterns) {
      return null;
    }

    for (var _iterator13 = patterns, _isArray13 = Array.isArray(_iterator13), _i13 = 0, _iterator13 = _isArray13 ? _iterator13 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator13);;) {
      var _ref14;

      if (_isArray13) {
        if (_i13 >= _iterator13.length) break;
        _ref14 = _iterator13[_i13++];
      } else {
        _i13 = _iterator13.next();
        if (_i13.done) break;
        _ref14 = _i13.value;
      }

      var pattern = _ref14;

      var _info4 = this.getStrictResolvedPattern(pattern);
      if (_info4.version === version) {
        return _info4;
      }
    }

    if (manifest && (0, (_index || _load_index()).getExoticResolver)(version)) {
      return this.exoticRangeMatch(patterns.map(this.getStrictResolvedPattern.bind(this)), manifest);
    }

    return null;
  };

  /**
   * Get the manifest of the highest known version that satisfies a package range
   */

  PackageResolver.prototype.getHighestRangeVersionMatch = function getHighestRangeVersionMatch(name, range, manifest) {
    var _this3 = this;

    var patterns = this.patternsByPackage[name];

    if (!patterns) {
      return null;
    }

    var versionNumbers = [];
    var resolvedPatterns = patterns.map(function (pattern) {
      var info = _this3.getStrictResolvedPattern(pattern);
      versionNumbers.push(info.version);

      return info;
    });

    var maxValidRange = semver.maxSatisfying(versionNumbers, range);

    if (!maxValidRange) {
      return manifest && (0, (_index || _load_index()).getExoticResolver)(range) ? this.exoticRangeMatch(resolvedPatterns, manifest) : null;
    }

    var indexOfmaxValidRange = versionNumbers.indexOf(maxValidRange);
    var maxValidRangeManifest = resolvedPatterns[indexOfmaxValidRange];

    return maxValidRangeManifest;
  };

  /**
   * Get the manifest of the package that matches an exotic range
   */

  PackageResolver.prototype.exoticRangeMatch = function exoticRangeMatch(resolvedPkgs, manifest) {
    var remote = manifest._remote;
    if (!(remote && remote.reference && remote.type === 'copy')) {
      return null;
    }

    var matchedPkg = resolvedPkgs.find(function (_ref15) {
      var pkgRemote = _ref15._remote;
      return pkgRemote && pkgRemote.reference === remote.reference && pkgRemote.type === 'copy';
    });

    if (matchedPkg) {
      manifest._remote = matchedPkg._remote;
    }

    return matchedPkg;
  };

  /**
   * Determine if LockfileEntry is incorrect, remove it from lockfile cache and consider the pattern as new
   */


  PackageResolver.prototype.isLockfileEntryOutdated = function isLockfileEntryOutdated(version, range, hasVersion) {
    return !!(semver.validRange(range) && semver.valid(version) && !(0, (_index || _load_index()).getExoticResolver)(range) && hasVersion && !semver.satisfies(version, range));
  };

  /**
   * TODO description
   */

  PackageResolver.prototype.find = function () {
    var _ref16 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (initialReq) {
      var req = this.resolveToResolution(initialReq);

      // we've already resolved it with a resolution
      if (!req) {
        return;
      }

      var request = new (_packageRequest || _load_packageRequest()).default(req, this);
      var fetchKey = `${req.registry}:${req.pattern}:${String(req.optional)}`;
      var initialFetch = !this.fetchingPatterns.has(fetchKey);
      var fresh = false;

      if (this.activity) {
        this.activity.tick(req.pattern);
      }

      if (initialFetch) {
        this.fetchingPatterns.add(fetchKey);

        var lockfileEntry = this.lockfile.getLocked(req.pattern);

        if (lockfileEntry) {
          var _normalizePattern = (0, (_normalizePattern2 || _load_normalizePattern()).normalizePattern)(req.pattern),
              range = _normalizePattern.range,
              hasVersion = _normalizePattern.hasVersion;

          if (this.isLockfileEntryOutdated(lockfileEntry.version, range, hasVersion)) {
            this.reporter.warn(this.reporter.lang('incorrectLockfileEntry', req.pattern));
            this.removePattern(req.pattern);
            this.lockfile.removePattern(req.pattern);
            fresh = true;
          }
        } else {
          fresh = true;
        }

        request.init();
      }

      yield request.find({ fresh, frozen: this.frozen });
    });

    function find(_x2) {
      return _ref16.apply(this, arguments);
    }

    return find;
  }();

  /**
   * TODO description
   */

  PackageResolver.prototype.init = function () {
    var _ref17 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (deps) {
      var _ref18 = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {
        isFlat: false,
        isFrozen: false,
        workspaceLayout: undefined
      },
          isFlat = _ref18.isFlat,
          isFrozen = _ref18.isFrozen,
          workspaceLayout = _ref18.workspaceLayout;

      this.flat = Boolean(isFlat);
      this.frozen = Boolean(isFrozen);
      this.workspaceLayout = workspaceLayout;
      var activity = this.activity = this.reporter.activity();

      for (var _iterator14 = deps, _isArray14 = Array.isArray(_iterator14), _i14 = 0, _iterator14 = _isArray14 ? _iterator14 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator14);;) {
        var _ref19;

        if (_isArray14) {
          if (_i14 >= _iterator14.length) break;
          _ref19 = _iterator14[_i14++];
        } else {
          _i14 = _iterator14.next();
          if (_i14.done) break;
          _ref19 = _i14.value;
        }

        var _req = _ref19;

        yield this.find(_req);
      }

      // all required package versions have been discovered, so now packages that
      // resolved to existing versions can be resolved to their best available version
      this.resolvePackagesWithExistingVersions();

      for (var _iterator15 = this.resolutionMap.delayQueue, _isArray15 = Array.isArray(_iterator15), _i15 = 0, _iterator15 = _isArray15 ? _iterator15 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator15);;) {
        var _ref20;

        if (_isArray15) {
          if (_i15 >= _iterator15.length) break;
          _ref20 = _iterator15[_i15++];
        } else {
          _i15 = _iterator15.next();
          if (_i15.done) break;
          _ref20 = _i15.value;
        }

        var _req2 = _ref20;

        this.resolveToResolution(_req2);
      }

      if (isFlat) {
        for (var _iterator16 = deps, _isArray16 = Array.isArray(_iterator16), _i16 = 0, _iterator16 = _isArray16 ? _iterator16 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator16);;) {
          var _ref21;

          if (_isArray16) {
            if (_i16 >= _iterator16.length) break;
            _ref21 = _iterator16[_i16++];
          } else {
            _i16 = _iterator16.next();
            if (_i16.done) break;
            _ref21 = _i16.value;
          }

          var dep = _ref21;

          var _name2 = (0, (_normalizePattern2 || _load_normalizePattern()).normalizePattern)(dep.pattern).name;
          this.optimizeResolutions(_name2);
        }
      }

      activity.end();
      this.activity = null;
    });

    function init(_x3) {
      return _ref17.apply(this, arguments);
    }

    return init;
  }();

  // for a given package, see if a single manifest can satisfy all ranges


  PackageResolver.prototype.optimizeResolutions = function optimizeResolutions(name) {
    var _this4 = this;

    var patterns = this.dedupePatterns(this.patternsByPackage[name] || []);

    // don't optimize things that already have a lockfile entry:
    // https://github.com/yarnpkg/yarn/issues/79
    var collapsablePatterns = patterns.filter(function (pattern) {
      var remote = _this4.patterns[pattern]._remote;
      return !_this4.lockfile.getLocked(pattern) && (!remote || remote.type !== 'workspace');
    });
    if (collapsablePatterns.length < 2) {
      return;
    }

    // reverse sort, so we'll find the maximum satisfying version first
    var availableVersions = this.getAllInfoForPatterns(collapsablePatterns).map(function (manifest) {
      return manifest.version;
    });
    availableVersions.sort(semver.rcompare);

    var ranges = collapsablePatterns.map(function (pattern) {
      return (0, (_normalizePattern2 || _load_normalizePattern()).normalizePattern)(pattern).range;
    });

    // find the most recent version that satisfies all patterns (if one exists), and
    // collapse to that version.

    var _loop = function _loop(version) {
      if (ranges.every(function (range) {
        return semver.satisfies(version, range);
      })) {
        _this4.collapsePackageVersions(name, version, collapsablePatterns);
        return {
          v: void 0
        };
      }
    };

    for (var _iterator17 = availableVersions, _isArray17 = Array.isArray(_iterator17), _i17 = 0, _iterator17 = _isArray17 ? _iterator17 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator17);;) {
      var _ref22;

      if (_isArray17) {
        if (_i17 >= _iterator17.length) break;
        _ref22 = _iterator17[_i17++];
      } else {
        _i17 = _iterator17.next();
        if (_i17.done) break;
        _ref22 = _i17.value;
      }

      var version = _ref22;

      var _ret = _loop(version);

      if (typeof _ret === "object") return _ret.v;
    }
  };

  /**
    * Called by the package requester for packages that this resolver already had
    * a matching version for. Delay the resolve, because better matches can still be
    * discovered.
    */

  PackageResolver.prototype.reportPackageWithExistingVersion = function reportPackageWithExistingVersion(req, info) {
    this.delayedResolveQueue.push({ req, info });
  };

  /**
    * Executes the resolve to existing versions for packages after the find process,
    * when all versions that are going to be used have been discovered.
    */

  PackageResolver.prototype.resolvePackagesWithExistingVersions = function resolvePackagesWithExistingVersions() {
    for (var _iterator18 = this.delayedResolveQueue, _isArray18 = Array.isArray(_iterator18), _i18 = 0, _iterator18 = _isArray18 ? _iterator18 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator18);;) {
      var _ref24;

      if (_isArray18) {
        if (_i18 >= _iterator18.length) break;
        _ref24 = _iterator18[_i18++];
      } else {
        _i18 = _iterator18.next();
        if (_i18.done) break;
        _ref24 = _i18.value;
      }

      var _ref23 = _ref24;
      var _req3 = _ref23.req,
          _info5 = _ref23.info;

      _req3.resolveToExistingVersion(_info5);
    }
  };

  PackageResolver.prototype.resolveToResolution = function resolveToResolution(req) {
    var parentNames = req.parentNames,
        pattern = req.pattern;


    if (!parentNames || this.flat) {
      return req;
    }

    var resolution = this.resolutionMap.find(pattern, parentNames);

    if (resolution) {
      var resolutionManifest = this.getResolvedPattern(resolution);

      if (resolutionManifest) {
        invariant(resolutionManifest._reference, 'resolutions should have a resolved reference');
        resolutionManifest._reference.patterns.push(pattern);
        this.addPattern(pattern, resolutionManifest);
        var lockManifest = this.lockfile.getLocked(pattern);
        if ((0, (_resolutionMap2 || _load_resolutionMap2()).shouldUpdateLockfile)(lockManifest, resolutionManifest._reference)) {
          this.lockfile.removePattern(pattern);
        }
      } else {
        this.resolutionMap.addToDelayQueue(req);
      }
      return null;
    }

    return req;
  };

  return PackageResolver;
}();

exports.default = PackageResolver;

/***/ 
