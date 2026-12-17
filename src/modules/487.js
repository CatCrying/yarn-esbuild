// yarn@1.22.22 lib/cli.js - webpack module 487

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.run = exports.Import = exports.noArguments = undefined;

var _getIterator2;

function _load_getIterator() {
  return _getIterator2 = _interopRequireDefault(require("./4.js"));
}

var _promise;

function _load_promise() {
  return _promise = _interopRequireDefault(require("./7.js"));
}

var _asyncToGenerator2;

function _load_asyncToGenerator() {
  return _asyncToGenerator2 = _interopRequireDefault(require("./2.js"));
}

var _classCallCheck2;

function _load_classCallCheck() {
  return _classCallCheck2 = _interopRequireDefault(require("./3.js"));
}

var _possibleConstructorReturn2;

function _load_possibleConstructorReturn() {
  return _possibleConstructorReturn2 = _interopRequireDefault(require("./11.js"));
}

var _inherits2;

function _load_inherits() {
  return _inherits2 = _interopRequireDefault(require("./10.js"));
}

var run = exports.run = function () {
  var _ref15 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (config, reporter, flags, args) {
    var imp = new Import(flags, config, reporter, new (_lockfile || _load_lockfile()).default({ cache: {} }));
    yield imp.init();
  });

  return function run(_x7, _x8, _x9, _x10) {
    return _ref15.apply(this, arguments);
  };
}();

exports.setFlags = setFlags;
exports.hasWrapper = hasWrapper;

var _install;

function _load_install() {
  return _install = require("./41.js");
}

var _check;

function _load_check() {
  return _check = require("./292.js");
}

var _errors;

function _load_errors() {
  return _errors = require("./6.js");
}

var _index;

function _load_index() {
  return _index = require("./75.js");
}

var _baseResolver;

function _load_baseResolver() {
  return _baseResolver = _interopRequireDefault(require("./118.js"));
}

var _hostedGitResolver;

function _load_hostedGitResolver() {
  return _hostedGitResolver = _interopRequireDefault(require("./99.js"));
}

var _hostedGitResolver2;

function _load_hostedGitResolver2() {
  return _hostedGitResolver2 = require("./99.js");
}

var _gistResolver;

function _load_gistResolver() {
  return _gistResolver = _interopRequireDefault(require("./203.js"));
}

var _gistResolver2;

function _load_gistResolver2() {
  return _gistResolver2 = require("./203.js");
}

var _gitResolver;

function _load_gitResolver() {
  return _gitResolver = _interopRequireDefault(require("./119.js"));
}

var _fileResolver;

function _load_fileResolver() {
  return _fileResolver = _interopRequireDefault(require("./202.js"));
}

var _packageResolver;

function _load_packageResolver() {
  return _packageResolver = _interopRequireDefault(require("./303.js"));
}

var _packageRequest;

function _load_packageRequest() {
  return _packageRequest = _interopRequireDefault(require("./117.js"));
}

var _packageReference;

function _load_packageReference() {
  return _packageReference = _interopRequireDefault(require("./302.js"));
}

var _packageFetcher;

function _load_packageFetcher() {
  return _packageFetcher = _interopRequireWildcard(require("./197.js"));
}

var _packageLinker;

function _load_packageLinker() {
  return _packageLinker = _interopRequireDefault(require("./198.js"));
}

var _packageCompatibility;

function _load_packageCompatibility() {
  return _packageCompatibility = _interopRequireWildcard(require("./196.js"));
}

var _lockfile;

function _load_lockfile() {
  return _lockfile = _interopRequireDefault(require("./25.js"));
}

var _normalizePattern9;

function _load_normalizePattern() {
  return _normalizePattern9 = require("./52.js");
}

var _logicalDependencyTree;

function _load_logicalDependencyTree() {
  return _logicalDependencyTree = require("./539.js");
}

var _fs;

function _load_fs() {
  return _fs = _interopRequireWildcard(require("./8.js"));
}

var _misc;

function _load_misc() {
  return _misc = _interopRequireWildcard(require("./28.js"));
}

var _constants;

function _load_constants() {
  return _constants = require("./13.js");
}

var _semver;

function _load_semver() {
  return _semver = _interopRequireDefault(require("./27.js"));
}

function _interopRequireWildcard(obj) { if (obj && obj.__esModule) { return obj; } else { var newObj = {}; if (obj != null) { for (var key in obj) { if (Object.prototype.hasOwnProperty.call(obj, key)) newObj[key] = obj[key]; } } newObj.default = obj; return newObj; } }

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var invariant = require("./15.js");
var path = require("path");
var uuid = require("./114.js");
var ssri = require("./93.js");
var nodeVersion = process.versions.node.split('-')[0];

var noArguments = exports.noArguments = true;

var ImportResolver = function (_BaseResolver) {
  (0, (_inherits2 || _load_inherits()).default)(ImportResolver, _BaseResolver);

  function ImportResolver() {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, ImportResolver);
    return (0, (_possibleConstructorReturn2 || _load_possibleConstructorReturn()).default)(this, _BaseResolver.apply(this, arguments));
  }

  ImportResolver.prototype.getCwd = function getCwd() {
    if (this.request.parentRequest) {
      var parent = this.resolver.getStrictResolvedPattern(this.request.parentRequest.pattern);
      invariant(parent._loc, 'expected package location');
      return path.dirname(parent._loc);
    }
    return this.config.cwd;
  };

  ImportResolver.prototype.resolveHostedGit = function resolveHostedGit(info, Resolver) {
    var _normalizePattern = (0, (_normalizePattern9 || _load_normalizePattern()).normalizePattern)(this.pattern),
        range = _normalizePattern.range;

    var exploded = (0, (_hostedGitResolver2 || _load_hostedGitResolver2()).explodeHostedGitFragment)(range, this.reporter);
    var hash = info.gitHead;
    invariant(hash, 'expected package gitHead');
    var url = Resolver.getTarballUrl(exploded, hash);
    info._uid = hash;
    info._remote = {
      resolved: url,
      type: 'tarball',
      registry: this.registry,
      reference: url,
      hash: null
    };
    return info;
  };

  ImportResolver.prototype.resolveGist = function resolveGist(info, Resolver) {
    var _normalizePattern2 = (0, (_normalizePattern9 || _load_normalizePattern()).normalizePattern)(this.pattern),
        range = _normalizePattern2.range;

    var _explodeGistFragment = (0, (_gistResolver2 || _load_gistResolver2()).explodeGistFragment)(range, this.reporter),
        id = _explodeGistFragment.id;

    var hash = info.gitHead;
    invariant(hash, 'expected package gitHead');
    var url = `https://gist.github.com/${id}.git`;
    info._uid = hash;
    info._remote = {
      resolved: `${url}#${hash}`,
      type: 'git',
      registry: this.registry,
      reference: url,
      hash
    };
    return info;
  };

  ImportResolver.prototype.resolveGit = function resolveGit(info, Resolver) {
    var url = info._resolved;
    var hash = info.gitHead;
    invariant(url, 'expected package _resolved');
    invariant(hash, 'expected package gitHead');
    info._uid = hash;
    info._remote = {
      resolved: `${url}#${hash}`,
      type: 'git',
      registry: this.registry,
      reference: url,
      hash
    };
    return info;
  };

  ImportResolver.prototype.resolveFile = function resolveFile(info, Resolver) {
    var _normalizePattern3 = (0, (_normalizePattern9 || _load_normalizePattern()).normalizePattern)(this.pattern),
        range = _normalizePattern3.range;

    var loc = (_misc || _load_misc()).removePrefix(range, 'file:');
    if (!path.isAbsolute(loc)) {
      loc = path.join(this.config.cwd, loc);
    }
    info._uid = info.version;
    info._remote = {
      type: 'copy',
      registry: this.registry,
      hash: `${uuid.v4()}-${new Date().getTime()}`,
      reference: loc
    };
    return info;
  };

  ImportResolver.prototype.resolveRegistry = function resolveRegistry(info) {
    var url = info._resolved;
    var hash = info._shasum;
    invariant(url, 'expected package _resolved');
    invariant(hash, 'expected package _shasum');
    if (this.config.getOption('registry') === (_constants || _load_constants()).YARN_REGISTRY) {
      url = url.replace((_constants || _load_constants()).NPM_REGISTRY_RE, (_constants || _load_constants()).YARN_REGISTRY);
    }
    info._uid = info.version;
    info._remote = {
      resolved: `${url}#${hash}`,
      type: 'tarball',
      registry: this.registry,
      reference: url,
      integrity: info._integrity ? ssri.parse(info._integrity) : ssri.fromHex(hash, 'sha1'),
      hash
    };
    return info;
  };

  ImportResolver.prototype.resolveImport = function resolveImport(info) {
    var _normalizePattern4 = (0, (_normalizePattern9 || _load_normalizePattern()).normalizePattern)(this.pattern),
        range = _normalizePattern4.range;

    var Resolver = (0, (_index || _load_index()).getExoticResolver)(range);
    if (Resolver && Resolver.prototype instanceof (_hostedGitResolver || _load_hostedGitResolver()).default) {
      return this.resolveHostedGit(info, Resolver);
    } else if (Resolver && Resolver === (_gistResolver || _load_gistResolver()).default) {
      return this.resolveGist(info, Resolver);
    } else if (Resolver && Resolver === (_gitResolver || _load_gitResolver()).default) {
      return this.resolveGit(info, Resolver);
    } else if (Resolver && Resolver === (_fileResolver || _load_fileResolver()).default) {
      return this.resolveFile(info, Resolver);
    }
    return this.resolveRegistry(info);
  };

  ImportResolver.prototype.resolveLocation = function () {
    var _ref = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (loc) {
      var info = yield this.config.tryManifest(loc, 'npm', false);
      if (!info) {
        return null;
      }
      return this.resolveImport(info);
    });

    function resolveLocation(_x) {
      return _ref.apply(this, arguments);
    }

    return resolveLocation;
  }();

  ImportResolver.prototype.resolveFixedVersion = function () {
    var _ref2 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (fixedVersionPattern) {
      var _normalizePattern5 = (0, (_normalizePattern9 || _load_normalizePattern()).normalizePattern)(fixedVersionPattern),
          range = _normalizePattern5.range;

      var exoticResolver = (0, (_index || _load_index()).getExoticResolver)(range);
      var manifest = exoticResolver ? yield this.request.findExoticVersionInfo(exoticResolver, range) : yield this.request.findVersionOnRegistry(fixedVersionPattern);
      return manifest;
    });

    function resolveFixedVersion(_x2) {
      return _ref2.apply(this, arguments);
    }

    return resolveFixedVersion;
  }();

  ImportResolver.prototype._resolveFromFixedVersions = function () {
    var _ref3 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* () {
      var _this2 = this;

      invariant(this.request instanceof ImportPackageRequest, 'request must be ImportPackageRequest');

      var _normalizePattern6 = (0, (_normalizePattern9 || _load_normalizePattern()).normalizePattern)(this.pattern),
          name = _normalizePattern6.name;

      invariant(this.request.dependencyTree instanceof (_logicalDependencyTree || _load_logicalDependencyTree()).LogicalDependencyTree, 'dependencyTree on request must be LogicalDependencyTree');
      var fixedVersionPattern = this.request.dependencyTree.getFixedVersionPattern(name, this.request.parentNames);
      var info = yield this.config.getCache(`import-resolver-${fixedVersionPattern}`, function () {
        return _this2.resolveFixedVersion(fixedVersionPattern);
      });
      if (info) {
        return info;
      }
      throw new (_errors || _load_errors()).MessageError(this.reporter.lang('importResolveFailed', name, this.getCwd()));
    });

    function _resolveFromFixedVersions() {
      return _ref3.apply(this, arguments);
    }

    return _resolveFromFixedVersions;
  }();

  ImportResolver.prototype._resolveFromNodeModules = function () {
    var _ref4 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* () {
      var _this3 = this;

      var _normalizePattern7 = (0, (_normalizePattern9 || _load_normalizePattern()).normalizePattern)(this.pattern),
          name = _normalizePattern7.name;

      var cwd = this.getCwd();

      var _loop = function* _loop() {
        var loc = path.join(cwd, 'node_modules', name);
        var info = yield _this3.config.getCache(`import-resolver-${loc}`, function () {
          return _this3.resolveLocation(loc);
        });
        if (info) {
          return {
            v: info
          };
        }
        cwd = path.resolve(cwd, '../..');
      };

      while (!path.relative(this.config.cwd, cwd).startsWith('..')) {
        var _ret = yield* _loop();

        if (typeof _ret === "object") return _ret.v;
      }
      throw new (_errors || _load_errors()).MessageError(this.reporter.lang('importResolveFailed', name, this.getCwd()));
    });

    function _resolveFromNodeModules() {
      return _ref4.apply(this, arguments);
    }

    return _resolveFromNodeModules;
  }();

  ImportResolver.prototype.resolve = function resolve() {
    if (this.request instanceof ImportPackageRequest && this.request.dependencyTree) {
      return this._resolveFromFixedVersions();
    } else {
      return this._resolveFromNodeModules();
    }
  };

  return ImportResolver;
}((_baseResolver || _load_baseResolver()).default);

var ImportPackageRequest = function (_PackageRequest) {
  (0, (_inherits2 || _load_inherits()).default)(ImportPackageRequest, _PackageRequest);

  function ImportPackageRequest(req, dependencyTree, resolver) {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, ImportPackageRequest);

    var _this4 = (0, (_possibleConstructorReturn2 || _load_possibleConstructorReturn()).default)(this, _PackageRequest.call(this, req, resolver));

    _this4.import = _this4.parentRequest instanceof ImportPackageRequest ? _this4.parentRequest.import : true;
    _this4.dependencyTree = dependencyTree;
    return _this4;
  }

  ImportPackageRequest.prototype.getRootName = function getRootName() {
    return this.resolver instanceof ImportPackageResolver && this.resolver.rootName || 'root';
  };

  ImportPackageRequest.prototype.getParentHumanName = function getParentHumanName() {
    return [this.getRootName()].concat(this.parentNames).join(' > ');
  };

  ImportPackageRequest.prototype.reportResolvedRangeMatch = function reportResolvedRangeMatch(info, resolved) {
    if (info.version === resolved.version) {
      return;
    }
    this.reporter.warn(this.reporter.lang('importResolvedRangeMatch', resolved.version, resolved.name, info.version, this.getParentHumanName()));
  };

  ImportPackageRequest.prototype._findResolvedManifest = function _findResolvedManifest(info) {
    var _normalizePattern8 = (0, (_normalizePattern9 || _load_normalizePattern()).normalizePattern)(this.pattern),
        range = _normalizePattern8.range,
        name = _normalizePattern8.name;

    var solvedRange = (_semver || _load_semver()).default.validRange(range) ? info.version : range;
    var resolved = this.resolver.getExactVersionMatch(name, solvedRange, info);
    if (resolved) {
      return resolved;
    }
    invariant(info._remote, 'expected package remote');
    var ref = new (_packageReference || _load_packageReference()).default(this, info, info._remote);
    info._reference = ref;
    return info;
  };

  ImportPackageRequest.prototype.resolveToExistingVersion = function resolveToExistingVersion(info) {
    var resolved = this._findResolvedManifest(info);
    invariant(resolved, 'should have found a resolved reference');
    var ref = resolved._reference;
    invariant(ref, 'should have a package reference');
    ref.addRequest(this);
    ref.addPattern(this.pattern, resolved);
    ref.addOptional(this.optional);
  };

  ImportPackageRequest.prototype.findVersionInfo = function findVersionInfo() {
    var _this5 = this;

    if (!this.import) {
      this.reporter.verbose(this.reporter.lang('skippingImport', this.pattern, this.getParentHumanName()));
      return _PackageRequest.prototype.findVersionInfo.call(this);
    }
    var resolver = new ImportResolver(this, this.pattern);
    return resolver.resolve().catch(function () {
      _this5.import = false;
      _this5.reporter.warn(_this5.reporter.lang('importFailed', _this5.pattern, _this5.getParentHumanName()));
      return _PackageRequest.prototype.findVersionInfo.call(_this5);
    });
  };

  return ImportPackageRequest;
}((_packageRequest || _load_packageRequest()).default);

var ImportPackageResolver = function (_PackageResolver) {
  (0, (_inherits2 || _load_inherits()).default)(ImportPackageResolver, _PackageResolver);

  function ImportPackageResolver(config, lockfile) {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, ImportPackageResolver);

    var _this6 = (0, (_possibleConstructorReturn2 || _load_possibleConstructorReturn()).default)(this, _PackageResolver.call(this, config, lockfile));

    _this6.next = [];
    _this6.rootName = 'root';
    return _this6;
  }

  ImportPackageResolver.prototype.find = function find(req) {
    this.next.push(req);
    return (_promise || _load_promise()).default.resolve();
  };

  ImportPackageResolver.prototype.findOne = function () {
    var _ref5 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (req) {
      if (this.activity) {
        this.activity.tick(req.pattern);
      }
      var request = new ImportPackageRequest(req, this.dependencyTree, this);
      yield request.find({ fresh: false });
    });

    function findOne(_x3) {
      return _ref5.apply(this, arguments);
    }

    return findOne;
  }();

  ImportPackageResolver.prototype.findAll = function () {
    var _ref6 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (deps) {
      var _this7 = this;

      yield (_promise || _load_promise()).default.all(deps.map(function (dep) {
        return _this7.findOne(dep);
      }));
      deps = this.next;
      this.next = [];
      if (!deps.length) {
        // all required package versions have been discovered, so now packages that
        // resolved to existing versions can be resolved to their best available version
        this.resolvePackagesWithExistingVersions();
        return;
      }
      yield this.findAll(deps);
    });

    function findAll(_x4) {
      return _ref6.apply(this, arguments);
    }

    return findAll;
  }();

  ImportPackageResolver.prototype.resetOptional = function resetOptional() {
    for (var pattern in this.patterns) {
      var ref = this.patterns[pattern]._reference;
      invariant(ref, 'expected reference');
      ref.optional = null;
      for (var _iterator = ref.requests, _isArray = Array.isArray(_iterator), _i = 0, _iterator = _isArray ? _iterator : (0, (_getIterator2 || _load_getIterator()).default)(_iterator);;) {
        var _ref7;

        if (_isArray) {
          if (_i >= _iterator.length) break;
          _ref7 = _iterator[_i++];
        } else {
          _i = _iterator.next();
          if (_i.done) break;
          _ref7 = _i.value;
        }

        var req = _ref7;

        ref.addOptional(req.optional);
      }
    }
  };

  ImportPackageResolver.prototype.init = function () {
    var _ref8 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (deps) {
      var _ref9 = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : { isFlat: false, isFrozen: false, workspaceLayout: undefined },
          isFlat = _ref9.isFlat,
          isFrozen = _ref9.isFrozen,
          workspaceLayout = _ref9.workspaceLayout;

      this.flat = Boolean(isFlat);
      var activity = this.activity = this.reporter.activity();
      yield this.findAll(deps);
      this.resetOptional();
      activity.end();
      this.activity = null;
    });

    function init(_x5) {
      return _ref8.apply(this, arguments);
    }

    return init;
  }();

  return ImportPackageResolver;
}((_packageResolver || _load_packageResolver()).default);

var Import = exports.Import = function (_Install) {
  (0, (_inherits2 || _load_inherits()).default)(Import, _Install);

  function Import(flags, config, reporter, lockfile) {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, Import);

    var _this8 = (0, (_possibleConstructorReturn2 || _load_possibleConstructorReturn()).default)(this, _Install.call(this, flags, config, reporter, lockfile));

    _this8.resolver = new ImportPackageResolver(_this8.config, _this8.lockfile);
    _this8.linker = new (_packageLinker || _load_packageLinker()).default(config, _this8.resolver);
    return _this8;
  }

  Import.prototype.createLogicalDependencyTree = function createLogicalDependencyTree(packageJson, packageLock) {
    invariant(packageJson, 'package.json should exist');
    invariant(packageLock, 'package-lock.json should exist');
    invariant(this.resolver instanceof ImportPackageResolver, 'resolver should be an ImportPackageResolver');
    try {
      this.resolver.dependencyTree = new (_logicalDependencyTree || _load_logicalDependencyTree()).LogicalDependencyTree(packageJson, packageLock);
    } catch (e) {
      throw new (_errors || _load_errors()).MessageError(this.reporter.lang('importSourceFilesCorrupted'));
    }
  };

  Import.prototype.getExternalLockfileContents = function () {
    var _ref10 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* () {
      try {
        var _ref11 = yield (_promise || _load_promise()).default.all([(_fs || _load_fs()).readFile(path.join(this.config.cwd, (_constants || _load_constants()).NODE_PACKAGE_JSON)), (_fs || _load_fs()).readFile(path.join(this.config.cwd, (_constants || _load_constants()).NPM_LOCK_FILENAME))]),
            _packageJson = _ref11[0],
            _packageLock = _ref11[1];

        return { packageJson: _packageJson, packageLock: _packageLock };
      } catch (e) {
        return { packageJson: null, packageLock: null };
      }
    });

    function getExternalLockfileContents() {
      return _ref10.apply(this, arguments);
    }

    return getExternalLockfileContents;
  }();

  Import.prototype.init = function () {
    var _ref12 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* () {
      if (yield (_fs || _load_fs()).exists(path.join(this.config.cwd, (_constants || _load_constants()).LOCKFILE_FILENAME))) {
        throw new (_errors || _load_errors()).MessageError(this.reporter.lang('lockfileExists'));
      }

      var _ref13 = yield this.getExternalLockfileContents(),
          packageJson = _ref13.packageJson,
          packageLock = _ref13.packageLock;

      var importSource = packageJson && packageLock && (_semver || _load_semver()).default.satisfies(nodeVersion, '>=5.0.0') ? 'package-lock.json' : 'node_modules';
      if (importSource === 'package-lock.json') {
        this.reporter.info(this.reporter.lang('importPackageLock'));
        this.createLogicalDependencyTree(packageJson, packageLock);
      }
      if (importSource === 'node_modules') {
        this.reporter.info(this.reporter.lang('importNodeModules'));
        yield (0, (_check || _load_check()).verifyTreeCheck)(this.config, this.reporter, {}, []);
      }

      var _ref14 = yield this.fetchRequestFromCwd(),
          requests = _ref14.requests,
          patterns = _ref14.patterns,
          manifest = _ref14.manifest;

      if (manifest.name && this.resolver instanceof ImportPackageResolver) {
        this.resolver.rootName = manifest.name;
      }
      yield this.resolver.init(requests, { isFlat: this.flags.flat, isFrozen: this.flags.frozenLockfile });
      var manifests = yield (_packageFetcher || _load_packageFetcher()).fetch(this.resolver.getManifests(), this.config);
      this.resolver.updateManifests(manifests);
      yield (_packageCompatibility || _load_packageCompatibility()).check(this.resolver.getManifests(), this.config, this.flags.ignoreEngines);
      yield this.linker.resolvePeerModules();
      yield this.saveLockfileAndIntegrity(patterns);
      return patterns;
    });

    function init() {
      return _ref12.apply(this, arguments);
    }

    return init;
  }();

  return Import;
}((_install || _load_install()).Install);

function setFlags(commander) {
  commander.description('Generates yarn.lock from an npm package-lock.json file or an existing npm-installed node_modules folder.');
}

function hasWrapper(commander, args) {
  return true;
}

/***/ 
