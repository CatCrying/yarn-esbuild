// yarn@1.22.22 lib/cli.js - webpack module 117

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});

var _promise;

function _load_promise() {
  return _promise = _interopRequireDefault(require("./7.js"));
}

var _getIterator2;

function _load_getIterator() {
  return _getIterator2 = _interopRequireDefault(require("./4.js"));
}

var _assign;

function _load_assign() {
  return _assign = _interopRequireDefault(require("./23.js"));
}

var _asyncToGenerator2;

function _load_asyncToGenerator() {
  return _asyncToGenerator2 = _interopRequireDefault(require("./2.js"));
}

var _classCallCheck2;

function _load_classCallCheck() {
  return _classCallCheck2 = _interopRequireDefault(require("./3.js"));
}

var _path;

function _load_path() {
  return _path = _interopRequireDefault(require("path"));
}

var _invariant;

function _load_invariant() {
  return _invariant = _interopRequireDefault(require("./15.js"));
}

var _semver;

function _load_semver() {
  return _semver = _interopRequireDefault(require("./27.js"));
}

var _validate;

function _load_validate() {
  return _validate = require("./120.js");
}

var _lockfile;

function _load_lockfile() {
  return _lockfile = _interopRequireDefault(require("./25.js"));
}

var _packageReference;

function _load_packageReference() {
  return _packageReference = _interopRequireDefault(require("./302.js"));
}

var _index;

function _load_index() {
  return _index = require("./75.js");
}

var _errors;

function _load_errors() {
  return _errors = require("./6.js");
}

var _constants;

function _load_constants() {
  return _constants = _interopRequireWildcard(require("./13.js"));
}

var _version;

function _load_version() {
  return _version = _interopRequireWildcard(require("./209.js"));
}

var _workspaceResolver;

function _load_workspaceResolver() {
  return _workspaceResolver = _interopRequireDefault(require("./526.js"));
}

var _fs;

function _load_fs() {
  return _fs = _interopRequireWildcard(require("./8.js"));
}

var _normalizePattern4;

function _load_normalizePattern() {
  return _normalizePattern4 = require("./52.js");
}

function _interopRequireWildcard(obj) { if (obj && obj.__esModule) { return obj; } else { var newObj = {}; if (obj != null) { for (var key in obj) { if (Object.prototype.hasOwnProperty.call(obj, key)) newObj[key] = obj[key]; } } newObj.default = obj; return newObj; } }

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var micromatch = require("./109.js");

var PackageRequest = function () {
  function PackageRequest(req, resolver) {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, PackageRequest);

    this.parentRequest = req.parentRequest;
    this.parentNames = req.parentNames || [];
    this.lockfile = resolver.lockfile;
    this.registry = req.registry;
    this.reporter = resolver.reporter;
    this.resolver = resolver;
    this.optional = req.optional;
    this.hint = req.hint;
    this.pattern = req.pattern;
    this.config = resolver.config;
    this.foundInfo = null;
  }

  PackageRequest.prototype.init = function init() {
    this.resolver.usedRegistries.add(this.registry);
  };

  PackageRequest.prototype.getLocked = function getLocked(remoteType) {
    // always prioritise root lockfile
    var shrunk = this.lockfile.getLocked(this.pattern);

    if (shrunk && shrunk.resolved) {
      var resolvedParts = (_version || _load_version()).explodeHashedUrl(shrunk.resolved);

      // Detect Git protocols (git://HOST/PATH or git+PROTOCOL://HOST/PATH)
      var preferredRemoteType = /^git(\+[a-z0-9]+)?:\/\//.test(resolvedParts.url) ? 'git' : remoteType;

      return {
        name: shrunk.name,
        version: shrunk.version,
        _uid: shrunk.uid,
        _remote: {
          resolved: shrunk.resolved,
          type: preferredRemoteType,
          reference: resolvedParts.url,
          hash: resolvedParts.hash,
          integrity: shrunk.integrity,
          registry: shrunk.registry,
          packageName: shrunk.name
        },
        optionalDependencies: shrunk.optionalDependencies || {},
        dependencies: shrunk.dependencies || {},
        prebuiltVariants: shrunk.prebuiltVariants || {}
      };
    } else {
      return null;
    }
  };

  /**
   * If the input pattern matches a registry one then attempt to find it on the registry.
   * Otherwise fork off to an exotic resolver if one matches.
   */

  PackageRequest.prototype.findVersionOnRegistry = function () {
    var _ref = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (pattern) {
      var _ref2 = yield this.normalize(pattern),
          range = _ref2.range,
          name = _ref2.name;

      var exoticResolver = (0, (_index || _load_index()).getExoticResolver)(range);
      if (exoticResolver) {
        var data = yield this.findExoticVersionInfo(exoticResolver, range);

        // clone data as we're manipulating it in place and this could be resolved multiple
        // times
        data = (0, (_assign || _load_assign()).default)({}, data);

        // this is so the returned package response uses the overridden name. ie. if the
        // package's actual name is `bar`, but it's been specified in the manifest like:
        //   "foo": "http://foo.com/bar.tar.gz"
        // then we use the foo name
        data.name = name;
        return data;
      }

      var Resolver = this.getRegistryResolver();
      var resolver = new Resolver(this, name, range);
      try {
        return yield resolver.resolve();
      } catch (err) {
        // if it is not an error thrown by yarn and it has a parent request,
        // thow a more readable error
        if (!(err instanceof (_errors || _load_errors()).MessageError) && this.parentRequest && this.parentRequest.pattern) {
          throw new (_errors || _load_errors()).MessageError(this.reporter.lang('requiredPackageNotFoundRegistry', pattern, this.parentRequest.pattern, this.registry));
        }
        throw err;
      }
    });

    function findVersionOnRegistry(_x) {
      return _ref.apply(this, arguments);
    }

    return findVersionOnRegistry;
  }();

  /**
   * Get the registry resolver associated with this package request.
   */

  PackageRequest.prototype.getRegistryResolver = function getRegistryResolver() {
    var Resolver = (_index || _load_index()).registries[this.registry];
    if (Resolver) {
      return Resolver;
    } else {
      throw new (_errors || _load_errors()).MessageError(this.reporter.lang('unknownRegistryResolver', this.registry));
    }
  };

  PackageRequest.prototype.normalizeRange = function () {
    var _ref3 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (pattern) {
      if (pattern.indexOf(':') > -1 || pattern.indexOf('@') > -1 || (0, (_index || _load_index()).getExoticResolver)(pattern)) {
        return pattern;
      }

      if (!(_semver || _load_semver()).default.validRange(pattern)) {
        try {
          if (yield (_fs || _load_fs()).exists((_path || _load_path()).default.join(this.config.cwd, pattern, (_constants || _load_constants()).NODE_PACKAGE_JSON))) {
            this.reporter.warn(this.reporter.lang('implicitFileDeprecated', pattern));
            return `file:${pattern}`;
          }
        } catch (err) {
          // pass
        }
      }

      return pattern;
    });

    function normalizeRange(_x2) {
      return _ref3.apply(this, arguments);
    }

    return normalizeRange;
  }();

  PackageRequest.prototype.normalize = function () {
    var _ref4 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (pattern) {
      var _normalizePattern = (0, (_normalizePattern4 || _load_normalizePattern()).normalizePattern)(pattern),
          name = _normalizePattern.name,
          range = _normalizePattern.range,
          hasVersion = _normalizePattern.hasVersion;

      var newRange = yield this.normalizeRange(range);
      return { name, range: newRange, hasVersion };
    });

    function normalize(_x3) {
      return _ref4.apply(this, arguments);
    }

    return normalize;
  }();

  /**
   * Construct an exotic resolver instance with the input `ExoticResolver` and `range`.
   */

  PackageRequest.prototype.findExoticVersionInfo = function findExoticVersionInfo(ExoticResolver, range) {
    var resolver = new ExoticResolver(this, range);
    return resolver.resolve();
  };

  /**
   * If the current pattern matches an exotic resolver then delegate to it or else try
   * the registry.
   */

  PackageRequest.prototype.findVersionInfo = function () {
    var _ref5 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* () {
      var exoticResolver = (0, (_index || _load_index()).getExoticResolver)(this.pattern);
      if (exoticResolver) {
        return this.findExoticVersionInfo(exoticResolver, this.pattern);
      } else if ((_workspaceResolver || _load_workspaceResolver()).default.isWorkspace(this.pattern, this.resolver.workspaceLayout)) {
        (0, (_invariant || _load_invariant()).default)(this.resolver.workspaceLayout, 'expected workspaceLayout');
        var resolver = new (_workspaceResolver || _load_workspaceResolver()).default(this, this.pattern, this.resolver.workspaceLayout);
        var manifest = void 0;
        if (this.config.focus && !(this.pattern.indexOf(this.resolver.workspaceLayout.virtualManifestName) !== -1) && !this.pattern.startsWith(this.config.focusedWorkspaceName + '@')) {
          var localInfo = this.resolver.workspaceLayout.getManifestByPattern(this.pattern);
          (0, (_invariant || _load_invariant()).default)(localInfo, 'expected local info for ' + this.pattern);
          var localManifest = localInfo.manifest;
          var requestPattern = localManifest.name + '@' + localManifest.version;
          manifest = yield this.findVersionOnRegistry(requestPattern);
        }
        return resolver.resolve(manifest);
      } else {
        return this.findVersionOnRegistry(this.pattern);
      }
    });

    function findVersionInfo() {
      return _ref5.apply(this, arguments);
    }

    return findVersionInfo;
  }();

  PackageRequest.prototype.reportResolvedRangeMatch = function reportResolvedRangeMatch(info, resolved) {};

  /**
   * Do the final resolve of a package that had a match with an existing version.
   * After all unique versions have been discovered, so the best available version
   * is found.
   */


  PackageRequest.prototype.resolveToExistingVersion = function resolveToExistingVersion(info) {
    // get final resolved version
    var _normalizePattern2 = (0, (_normalizePattern4 || _load_normalizePattern()).normalizePattern)(this.pattern),
        range = _normalizePattern2.range,
        name = _normalizePattern2.name;

    var solvedRange = (_semver || _load_semver()).default.validRange(range) ? info.version : range;
    var resolved = this.resolver.getHighestRangeVersionMatch(name, solvedRange, info);
    (0, (_invariant || _load_invariant()).default)(resolved, 'should have a resolved reference');

    this.reportResolvedRangeMatch(info, resolved);
    var ref = resolved._reference;
    (0, (_invariant || _load_invariant()).default)(ref, 'Resolved package info has no package reference');
    ref.addRequest(this);
    ref.addPattern(this.pattern, resolved);
    ref.addOptional(this.optional);
  };

  /**
   * TODO description
   */


  PackageRequest.prototype.find = function () {
    var _ref6 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (_ref7) {
      var fresh = _ref7.fresh,
          frozen = _ref7.frozen;

      // find version info for this package pattern
      var info = yield this.findVersionInfo();

      if (!(_semver || _load_semver()).default.valid(info.version)) {
        throw new (_errors || _load_errors()).MessageError(this.reporter.lang('invalidPackageVersion', info.name, info.version));
      }

      info.fresh = fresh;
      (0, (_validate || _load_validate()).cleanDependencies)(info, false, this.reporter, function () {
        // swallow warnings
      });

      // check if while we were resolving this dep we've already resolved one that satisfies
      // the same range

      var _normalizePattern3 = (0, (_normalizePattern4 || _load_normalizePattern()).normalizePattern)(this.pattern),
          range = _normalizePattern3.range,
          name = _normalizePattern3.name;

      var solvedRange = (_semver || _load_semver()).default.validRange(range) ? info.version : range;
      var resolved = !info.fresh || frozen ? this.resolver.getExactVersionMatch(name, solvedRange, info) : this.resolver.getHighestRangeVersionMatch(name, solvedRange, info);

      if (resolved) {
        this.resolver.reportPackageWithExistingVersion(this, info);
        return;
      }

      if (info.flat && !this.resolver.flat) {
        throw new (_errors || _load_errors()).MessageError(this.reporter.lang('flatGlobalError', `${info.name}@${info.version}`));
      }

      // validate version info
      PackageRequest.validateVersionInfo(info, this.reporter);

      //
      var remote = info._remote;
      (0, (_invariant || _load_invariant()).default)(remote, 'Missing remote');

      // set package reference
      var ref = new (_packageReference || _load_packageReference()).default(this, info, remote);
      ref.addPattern(this.pattern, info);
      ref.addOptional(this.optional);
      ref.setFresh(fresh);
      info._reference = ref;
      info._remote = remote;
      // start installation of dependencies
      var promises = [];
      var deps = [];
      var parentNames = [].concat(this.parentNames, [name]);
      // normal deps
      for (var depName in info.dependencies) {
        var depPattern = depName + '@' + info.dependencies[depName];
        deps.push(depPattern);
        promises.push(this.resolver.find({
          pattern: depPattern,
          registry: remote.registry,
          // dependencies of optional dependencies should themselves be optional
          optional: this.optional,
          parentRequest: this,
          parentNames
        }));
      }

      // optional deps
      for (var _depName in info.optionalDependencies) {
        var _depPattern = _depName + '@' + info.optionalDependencies[_depName];
        deps.push(_depPattern);
        promises.push(this.resolver.find({
          hint: 'optional',
          pattern: _depPattern,
          registry: remote.registry,
          optional: true,
          parentRequest: this,
          parentNames
        }));
      }
      if (remote.type === 'workspace' && !this.config.production) {
        // workspaces support dev dependencies
        for (var _depName2 in info.devDependencies) {
          var _depPattern2 = _depName2 + '@' + info.devDependencies[_depName2];
          deps.push(_depPattern2);
          promises.push(this.resolver.find({
            hint: 'dev',
            pattern: _depPattern2,
            registry: remote.registry,
            optional: false,
            parentRequest: this,
            parentNames
          }));
        }
      }

      for (var _iterator = promises, _isArray = Array.isArray(_iterator), _i = 0, _iterator = _isArray ? _iterator : (0, (_getIterator2 || _load_getIterator()).default)(_iterator);;) {
        var _ref8;

        if (_isArray) {
          if (_i >= _iterator.length) break;
          _ref8 = _iterator[_i++];
        } else {
          _i = _iterator.next();
          if (_i.done) break;
          _ref8 = _i.value;
        }

        var promise = _ref8;

        yield promise;
      }

      ref.addDependencies(deps);

      // Now that we have all dependencies, it's safe to propagate optional
      for (var _iterator2 = ref.requests.slice(1), _isArray2 = Array.isArray(_iterator2), _i2 = 0, _iterator2 = _isArray2 ? _iterator2 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator2);;) {
        var _ref9;

        if (_isArray2) {
          if (_i2 >= _iterator2.length) break;
          _ref9 = _iterator2[_i2++];
        } else {
          _i2 = _iterator2.next();
          if (_i2.done) break;
          _ref9 = _i2.value;
        }

        var otherRequest = _ref9;

        ref.addOptional(otherRequest.optional);
      }
    });

    function find(_x4) {
      return _ref6.apply(this, arguments);
    }

    return find;
  }();

  /**
   * TODO description
   */

  PackageRequest.validateVersionInfo = function validateVersionInfo(info, reporter) {
    // human readable name to use in errors
    var human = `${info.name}@${info.version}`;

    info.version = PackageRequest.getPackageVersion(info);

    for (var _iterator3 = (_constants || _load_constants()).REQUIRED_PACKAGE_KEYS, _isArray3 = Array.isArray(_iterator3), _i3 = 0, _iterator3 = _isArray3 ? _iterator3 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator3);;) {
      var _ref10;

      if (_isArray3) {
        if (_i3 >= _iterator3.length) break;
        _ref10 = _iterator3[_i3++];
      } else {
        _i3 = _iterator3.next();
        if (_i3.done) break;
        _ref10 = _i3.value;
      }

      var key = _ref10;

      if (!info[key]) {
        throw new (_errors || _load_errors()).MessageError(reporter.lang('missingRequiredPackageKey', human, key));
      }
    }
  };

  /**
   * Returns the package version if present, else defaults to the uid
   */

  PackageRequest.getPackageVersion = function getPackageVersion(info) {
    // TODO possibly reconsider this behaviour
    return info.version === undefined ? info._uid : info.version;
  };

  /**
   * Gets all of the outdated packages and sorts them appropriately
   */

  PackageRequest.getOutdatedPackages = function () {
    var _ref11 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (lockfile, install, config, reporter, filterByPatterns, flags) {
      var _ref12 = yield install.fetchRequestFromCwd(),
          reqPatterns = _ref12.requests,
          workspaceLayout = _ref12.workspaceLayout;

      // Filter out workspace patterns if necessary


      var depReqPatterns = workspaceLayout ? reqPatterns.filter(function (p) {
        return !workspaceLayout.getManifestByPattern(p.pattern);
      }) : reqPatterns;

      // filter the list down to just the packages requested.
      // prevents us from having to query the metadata for all packages.
      if (filterByPatterns && filterByPatterns.length || flags && flags.pattern) {
        var filterByNames = filterByPatterns && filterByPatterns.length ? filterByPatterns.map(function (pattern) {
          return (0, (_normalizePattern4 || _load_normalizePattern()).normalizePattern)(pattern).name;
        }) : [];
        depReqPatterns = depReqPatterns.filter(function (dep) {
          return filterByNames.indexOf((0, (_normalizePattern4 || _load_normalizePattern()).normalizePattern)(dep.pattern).name) >= 0 || flags && flags.pattern && micromatch.contains((0, (_normalizePattern4 || _load_normalizePattern()).normalizePattern)(dep.pattern).name, flags.pattern);
        });
      }

      var deps = yield (_promise || _load_promise()).default.all(depReqPatterns.map(function () {
        var _ref13 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (_ref14) {
          var pattern = _ref14.pattern,
              hint = _ref14.hint,
              workspaceName = _ref14.workspaceName,
              workspaceLoc = _ref14.workspaceLoc;

          var locked = lockfile.getLocked(pattern);
          if (!locked) {
            throw new (_errors || _load_errors()).MessageError(reporter.lang('lockfileOutdated'));
          }

          var name = locked.name,
              current = locked.version;

          var latest = '';
          var wanted = '';
          var url = '';

          var normalized = (0, (_normalizePattern4 || _load_normalizePattern()).normalizePattern)(pattern);

          if ((0, (_index || _load_index()).getExoticResolver)(pattern) || (0, (_index || _load_index()).getExoticResolver)(normalized.range)) {
            latest = wanted = 'exotic';
            url = normalized.range;
          } else {
            var registry = config.registries[locked.registry];

            var _ref15 = yield registry.checkOutdated(config, name, normalized.range);

            latest = _ref15.latest;
            wanted = _ref15.wanted;
            url = _ref15.url;
          }

          return {
            name,
            current,
            wanted,
            latest,
            url,
            hint,
            range: normalized.range,
            upgradeTo: '',
            workspaceName: workspaceName || '',
            workspaceLoc: workspaceLoc || ''
          };
        });

        return function (_x11) {
          return _ref13.apply(this, arguments);
        };
      }()));

      // Make sure to always output `exotic` versions to be compatible with npm
      var isDepOld = function isDepOld(_ref16) {
        var current = _ref16.current,
            latest = _ref16.latest,
            wanted = _ref16.wanted;
        return latest === 'exotic' || (_semver || _load_semver()).default.lt(current, wanted) || (_semver || _load_semver()).default.lt(current, latest);
      };
      var orderByName = function orderByName(depA, depB) {
        return depA.name.localeCompare(depB.name);
      };
      return deps.filter(isDepOld).sort(orderByName);
    });

    function getOutdatedPackages(_x5, _x6, _x7, _x8, _x9, _x10) {
      return _ref11.apply(this, arguments);
    }

    return getOutdatedPackages;
  }();

  return PackageRequest;
}();

exports.default = PackageRequest;

/***/ 
