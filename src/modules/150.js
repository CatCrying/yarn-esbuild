// yarn@1.22.22 lib/cli.js - webpack module 150

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});

var _stringify;

function _load_stringify() {
  return _stringify = _interopRequireDefault(require("./37.js"));
}

var _extends2;

function _load_extends() {
  return _extends2 = _interopRequireDefault(require("./24.js"));
}

var _set;

function _load_set() {
  return _set = _interopRequireDefault(require("./16.js"));
}

var _promise;

function _load_promise() {
  return _promise = _interopRequireDefault(require("./7.js"));
}

var _map;

function _load_map() {
  return _map = _interopRequireDefault(require("./42.js"));
}

var _getIterator2;

function _load_getIterator() {
  return _getIterator2 = _interopRequireDefault(require("./4.js"));
}

var _asyncToGenerator2;

function _load_asyncToGenerator() {
  return _asyncToGenerator2 = _interopRequireDefault(require("./2.js"));
}

var _classCallCheck2;

function _load_classCallCheck() {
  return _classCallCheck2 = _interopRequireDefault(require("./3.js"));
}

var _keys;

function _load_keys() {
  return _keys = _interopRequireDefault(require("./14.js"));
}

exports.extractWorkspaces = extractWorkspaces;

var _executeLifecycleScript;

function _load_executeLifecycleScript() {
  return _executeLifecycleScript = require("./100.js");
}

var _path;

function _load_path() {
  return _path = require("./314.js");
}

var _conversion;

function _load_conversion() {
  return _conversion = require("./275.js");
}

var _index;

function _load_index() {
  return _index = _interopRequireDefault(require("./206.js"));
}

var _errors;

function _load_errors() {
  return _errors = require("./6.js");
}

var _fs;

function _load_fs() {
  return _fs = _interopRequireWildcard(require("./8.js"));
}

var _constants;

function _load_constants() {
  return _constants = _interopRequireWildcard(require("./13.js"));
}

var _packageConstraintResolver;

function _load_packageConstraintResolver() {
  return _packageConstraintResolver = _interopRequireDefault(require("./511.js"));
}

var _requestManager;

function _load_requestManager() {
  return _requestManager = _interopRequireDefault(require("./315.js"));
}

var _index2;

function _load_index2() {
  return _index2 = require("./61.js");
}

var _index3;

function _load_index3() {
  return _index3 = require("./189.js");
}

var _map2;

function _load_map2() {
  return _map2 = _interopRequireDefault(require("./51.js"));
}

function _interopRequireWildcard(obj) { if (obj && obj.__esModule) { return obj; } else { var newObj = {}; if (obj != null) { for (var key in obj) { if (Object.prototype.hasOwnProperty.call(obj, key)) newObj[key] = obj[key]; } } newObj.default = obj; return newObj; } }

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var crypto = require("crypto");
var detectIndent = require("./658.js");
var invariant = require("./15.js");
var path = require("path");
var micromatch = require("./109.js");
var isCi = require("./365.js");

function sortObject(object) {
  var sortedObject = {};
  (0, (_keys || _load_keys()).default)(object).sort().forEach(function (item) {
    sortedObject[item] = object[item];
  });
  return sortedObject;
}

var Config = function () {
  function Config(reporter) {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, Config);

    this.constraintResolver = new (_packageConstraintResolver || _load_packageConstraintResolver()).default(this, reporter);
    this.requestManager = new (_requestManager || _load_requestManager()).default(reporter);
    this.reporter = reporter;
    this._init({});
  }

  //


  //


  // cache packages in offline mirror folder as new .tgz files


  //


  //


  //


  //


  //


  //


  //


  //


  //


  //


  //


  // Whether we should ignore executing lifecycle scripts


  //


  //


  //


  //


  /**
   * Execute a promise produced by factory if it doesn't exist in our cache with
   * the associated key.
   */

  Config.prototype.getCache = function getCache(key, factory) {
    var _this = this;

    var cached = this.cache[key];
    if (cached) {
      return cached;
    }

    return this.cache[key] = factory().catch(function (err) {
      _this.cache[key] = null;
      throw err;
    });
  };

  /**
   * Get a config option from our yarn config.
   */

  Config.prototype.getOption = function getOption(key) {
    var resolve = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : false;

    var value = this.registries.yarn.getOption(key);

    if (resolve && typeof value === 'string' && value.length) {
      return (0, (_path || _load_path()).resolveWithHome)(value);
    }

    return value;
  };

  /**
   * Reduce a list of versions to a single one based on an input range.
   */

  Config.prototype.resolveConstraints = function resolveConstraints(versions, range) {
    return this.constraintResolver.reduce(versions, range);
  };

  /**
   * Initialise config. Fetch registry options, find package roots.
   */

  Config.prototype.init = function () {
    var _ref = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* () {
      var _this2 = this;

      var opts = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {};

      this._init(opts);

      this.workspaceRootFolder = yield this.findWorkspaceRoot(this.cwd);
      this.lockfileFolder = this.workspaceRootFolder || this.cwd;

      // using focus in a workspace root is not allowed
      if (this.focus && (!this.workspaceRootFolder || this.cwd === this.workspaceRootFolder)) {
        throw new (_errors || _load_errors()).MessageError(this.reporter.lang('workspacesFocusRootCheck'));
      }

      if (this.focus) {
        var focusedWorkspaceManifest = yield this.readRootManifest();
        this.focusedWorkspaceName = focusedWorkspaceManifest.name;
      }

      this.linkedModules = [];

      var linkedModules = void 0;
      try {
        linkedModules = yield (_fs || _load_fs()).readdir(this.linkFolder);
      } catch (err) {
        if (err.code === 'ENOENT') {
          linkedModules = [];
        } else {
          throw err;
        }
      }

      var _loop = function* _loop(dir) {
        var linkedPath = path.join(_this2.linkFolder, dir);

        if (dir[0] === '@') {
          var _linkedModules;

          // it's a scope, not a package
          var scopedLinked = yield (_fs || _load_fs()).readdir(linkedPath);
          (_linkedModules = _this2.linkedModules).push.apply(_linkedModules, scopedLinked.map(function (scopedDir) {
            return path.join(dir, scopedDir);
          }));
        } else {
          _this2.linkedModules.push(dir);
        }
      };

      for (var _iterator = linkedModules, _isArray = Array.isArray(_iterator), _i = 0, _iterator = _isArray ? _iterator : (0, (_getIterator2 || _load_getIterator()).default)(_iterator);;) {
        var _ref2;

        if (_isArray) {
          if (_i >= _iterator.length) break;
          _ref2 = _iterator[_i++];
        } else {
          _i = _iterator.next();
          if (_i.done) break;
          _ref2 = _i.value;
        }

        var dir = _ref2;
        yield* _loop(dir);
      }

      for (var _iterator2 = (0, (_keys || _load_keys()).default)((_index2 || _load_index2()).registries), _isArray2 = Array.isArray(_iterator2), _i2 = 0, _iterator2 = _isArray2 ? _iterator2 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator2);;) {
        var _ref3;

        if (_isArray2) {
          if (_i2 >= _iterator2.length) break;
          _ref3 = _iterator2[_i2++];
        } else {
          _i2 = _iterator2.next();
          if (_i2.done) break;
          _ref3 = _i2.value;
        }

        var _key = _ref3;

        var Registry = (_index2 || _load_index2()).registries[_key];

        var extraneousRcFiles = Registry === (_index2 || _load_index2()).registries.yarn ? this.extraneousYarnrcFiles : [];

        // instantiate registry
        var _registry = new Registry(this.cwd, this.registries, this.requestManager, this.reporter, this.enableDefaultRc, extraneousRcFiles);
        yield _registry.init({
          registry: opts.registry
        });

        this.registries[_key] = _registry;
        if (this.registryFolders.indexOf(_registry.folder) === -1) {
          this.registryFolders.push(_registry.folder);
        }
      }

      if (this.modulesFolder) {
        this.registryFolders = [this.modulesFolder];
      }

      this.networkConcurrency = opts.networkConcurrency || Number(this.getOption('network-concurrency')) || (_constants || _load_constants()).NETWORK_CONCURRENCY;

      this.childConcurrency = opts.childConcurrency || Number(this.getOption('child-concurrency')) || Number(process.env.CHILD_CONCURRENCY) || (_constants || _load_constants()).CHILD_CONCURRENCY;

      this.networkTimeout = opts.networkTimeout || Number(this.getOption('network-timeout')) || (_constants || _load_constants()).NETWORK_TIMEOUT;

      var httpProxy = opts.httpProxy || this.getOption('proxy');
      var httpsProxy = opts.httpsProxy || this.getOption('https-proxy');
      this.requestManager.setOptions({
        userAgent: String(this.getOption('user-agent')),
        httpProxy: httpProxy === false ? false : String(httpProxy || ''),
        httpsProxy: httpsProxy === false ? false : String(httpsProxy || ''),
        strictSSL: Boolean(this.getOption('strict-ssl')),
        ca: Array.prototype.concat(opts.ca || this.getOption('ca') || []).map(String),
        cafile: String(opts.cafile || this.getOption('cafile', true) || ''),
        cert: String(opts.cert || this.getOption('cert') || ''),
        key: String(opts.key || this.getOption('key') || ''),
        networkConcurrency: this.networkConcurrency,
        networkTimeout: this.networkTimeout
      });

      this.globalFolder = opts.globalFolder || String(this.getOption('global-folder', true));
      if (this.globalFolder === 'undefined') {
        this.globalFolder = (_constants || _load_constants()).GLOBAL_MODULE_DIRECTORY;
      }

      var cacheRootFolder = opts.cacheFolder || this.getOption('cache-folder', true);

      if (!cacheRootFolder) {
        var preferredCacheFolders = (_constants || _load_constants()).PREFERRED_MODULE_CACHE_DIRECTORIES;
        var preferredCacheFolder = opts.preferredCacheFolder || this.getOption('preferred-cache-folder', true);

        if (preferredCacheFolder) {
          preferredCacheFolders = [String(preferredCacheFolder)].concat(preferredCacheFolders);
        }

        var cacheFolderQuery = yield (_fs || _load_fs()).getFirstSuitableFolder(preferredCacheFolders, (_fs || _load_fs()).constants.W_OK | (_fs || _load_fs()).constants.X_OK | (_fs || _load_fs()).constants.R_OK // eslint-disable-line no-bitwise
        );
        for (var _iterator3 = cacheFolderQuery.skipped, _isArray3 = Array.isArray(_iterator3), _i3 = 0, _iterator3 = _isArray3 ? _iterator3 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator3);;) {
          var _ref4;

          if (_isArray3) {
            if (_i3 >= _iterator3.length) break;
            _ref4 = _iterator3[_i3++];
          } else {
            _i3 = _iterator3.next();
            if (_i3.done) break;
            _ref4 = _i3.value;
          }

          var skippedEntry = _ref4;

          this.reporter.warn(this.reporter.lang('cacheFolderSkipped', skippedEntry.folder));
        }

        cacheRootFolder = cacheFolderQuery.folder;
        if (cacheRootFolder && cacheFolderQuery.skipped.length > 0) {
          this.reporter.warn(this.reporter.lang('cacheFolderSelected', cacheRootFolder));
        }
      }

      if (!cacheRootFolder) {
        throw new (_errors || _load_errors()).MessageError(this.reporter.lang('cacheFolderMissing'));
      } else {
        this._cacheRootFolder = String(cacheRootFolder);
      }

      var manifest = yield this.maybeReadManifest(this.lockfileFolder);

      var plugnplayByEnv = this.getOption('plugnplay-override');
      if (plugnplayByEnv != null) {
        this.plugnplayEnabled = plugnplayByEnv !== 'false' && plugnplayByEnv !== '0';
        this.plugnplayPersist = false;
      } else if (opts.enablePnp || opts.disablePnp) {
        this.plugnplayEnabled = !!opts.enablePnp;
        this.plugnplayPersist = true;
      } else if (manifest && manifest.installConfig && manifest.installConfig.pnp) {
        this.plugnplayEnabled = !!manifest.installConfig.pnp;
        this.plugnplayPersist = false;
      } else {
        this.plugnplayEnabled = false;
        this.plugnplayPersist = false;
      }

      if (process.platform === 'win32') {
        var cacheRootFolderDrive = path.parse(this._cacheRootFolder).root.toLowerCase();
        var lockfileFolderDrive = path.parse(this.lockfileFolder).root.toLowerCase();

        if (cacheRootFolderDrive !== lockfileFolderDrive) {
          if (this.plugnplayEnabled) {
            this.reporter.warn(this.reporter.lang('plugnplayWindowsSupport'));
          }
          this.plugnplayEnabled = false;
          this.plugnplayPersist = false;
        }
      }

      this.plugnplayShebang = String(this.getOption('plugnplay-shebang') || '') || '/usr/bin/env node';
      this.plugnplayBlacklist = String(this.getOption('plugnplay-blacklist') || '') || null;

      this.ignoreScripts = opts.ignoreScripts || Boolean(this.getOption('ignore-scripts', false));

      this.workspacesEnabled = this.getOption('workspaces-experimental') !== false;
      this.workspacesNohoistEnabled = this.getOption('workspaces-nohoist-experimental') !== false;

      this.offlineCacheFolder = String(this.getOption('offline-cache-folder') || '') || null;

      this.pruneOfflineMirror = Boolean(this.getOption('yarn-offline-mirror-pruning'));
      this.enableMetaFolder = Boolean(this.getOption('enable-meta-folder'));
      this.enableLockfileVersions = Boolean(this.getOption('yarn-enable-lockfile-versions'));
      this.linkFileDependencies = Boolean(this.getOption('yarn-link-file-dependencies'));
      this.packBuiltPackages = Boolean(this.getOption('experimental-pack-script-packages-in-mirror'));

      this.autoAddIntegrity = !(0, (_conversion || _load_conversion()).boolifyWithDefault)(String(this.getOption('unsafe-disable-integrity-migration')), true);

      //init & create cacheFolder, tempFolder
      this.cacheFolder = path.join(this._cacheRootFolder, 'v' + String((_constants || _load_constants()).CACHE_VERSION));
      this.tempFolder = opts.tempFolder || path.join(this.cacheFolder, '.tmp');
      yield (_fs || _load_fs()).mkdirp(this.cacheFolder);
      yield (_fs || _load_fs()).mkdirp(this.tempFolder);

      if (opts.production !== undefined) {
        this.production = Boolean(opts.production);
      } else {
        this.production = Boolean(this.getOption('production')) || process.env.NODE_ENV === 'production' && process.env.NPM_CONFIG_PRODUCTION !== 'false' && process.env.YARN_PRODUCTION !== 'false';
      }

      if (this.workspaceRootFolder && !this.workspacesEnabled) {
        throw new (_errors || _load_errors()).MessageError(this.reporter.lang('workspacesDisabled'));
      }
    });

    function init() {
      return _ref.apply(this, arguments);
    }

    return init;
  }();

  Config.prototype._init = function _init(opts) {
    this.registryFolders = [];
    this.linkedModules = [];

    this.registries = (0, (_map2 || _load_map2()).default)();
    this.cache = (0, (_map2 || _load_map2()).default)();

    // Ensure the cwd is always an absolute path.
    this.cwd = path.resolve(opts.cwd || this.cwd || process.cwd());

    this.looseSemver = opts.looseSemver == undefined ? true : opts.looseSemver;

    this.commandName = opts.commandName || '';

    this.enableDefaultRc = opts.enableDefaultRc !== false;
    this.extraneousYarnrcFiles = opts.extraneousYarnrcFiles || [];

    this.preferOffline = !!opts.preferOffline;
    this.modulesFolder = opts.modulesFolder;
    this.linkFolder = opts.linkFolder || (_constants || _load_constants()).LINK_REGISTRY_DIRECTORY;
    this.offline = !!opts.offline;
    this.binLinks = !!opts.binLinks;
    this.updateChecksums = !!opts.updateChecksums;
    this.plugnplayUnplugged = [];
    this.plugnplayPurgeUnpluggedPackages = false;

    this.ignorePlatform = !!opts.ignorePlatform;
    this.ignoreScripts = !!opts.ignoreScripts;

    this.disablePrepublish = !!opts.disablePrepublish;

    // $FlowFixMe$
    this.nonInteractive = !!opts.nonInteractive || isCi || !process.stdout.isTTY;

    this.requestManager.setOptions({
      offline: !!opts.offline && !opts.preferOffline,
      captureHar: !!opts.captureHar
    });

    this.focus = !!opts.focus;
    this.focusedWorkspaceName = '';

    /* [removed by scripts/extract.mjs: OTP: config field] */
  };

  /**
   * Generate a name suitable as unique filesystem identifier for the specified package.
   */

  Config.prototype.generateUniquePackageSlug = function generateUniquePackageSlug(pkg) {
    var slug = pkg.name;

    slug = slug.replace(/[^@a-z0-9]+/g, '-');
    slug = slug.replace(/^-+|-+$/g, '');

    if (pkg.registry) {
      slug = `${pkg.registry}-${slug}`;
    } else {
      slug = `unknown-${slug}`;
    }

    var hash = pkg.remote.hash;


    if (pkg.version) {
      slug += `-${pkg.version}`;
    }

    if (pkg.uid && pkg.version !== pkg.uid) {
      slug += `-${pkg.uid}`;
    } else if (hash) {
      slug += `-${hash}`;
    }

    if (pkg.remote.integrity) {
      slug += `-integrity`;
    }

    return slug;
  };

  /**
   * Generate an absolute module path.
   */

  Config.prototype.generateModuleCachePath = function generateModuleCachePath(pkg) {
    invariant(this.cacheFolder, 'No package root');
    invariant(pkg, 'Undefined package');

    var slug = this.generateUniquePackageSlug(pkg);
    return path.join(this.cacheFolder, slug, 'node_modules', pkg.name);
  };

  /**
   */

  Config.prototype.getUnpluggedPath = function getUnpluggedPath() {
    return path.join(this.lockfileFolder, '.pnp', 'unplugged');
  };

  /**
    */

  Config.prototype.generatePackageUnpluggedPath = function generatePackageUnpluggedPath(pkg) {
    var slug = this.generateUniquePackageSlug(pkg);
    return path.join(this.getUnpluggedPath(), slug, 'node_modules', pkg.name);
  };

  /**
   */

  Config.prototype.listUnpluggedPackageFolders = function () {
    var _ref5 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* () {
      var unpluggedPackages = new (_map || _load_map()).default();
      var unpluggedPath = this.getUnpluggedPath();

      if (!(yield (_fs || _load_fs()).exists(unpluggedPath))) {
        return unpluggedPackages;
      }

      for (var _iterator4 = yield (_fs || _load_fs()).readdir(unpluggedPath), _isArray4 = Array.isArray(_iterator4), _i4 = 0, _iterator4 = _isArray4 ? _iterator4 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator4);;) {
        var _ref6;

        if (_isArray4) {
          if (_i4 >= _iterator4.length) break;
          _ref6 = _iterator4[_i4++];
        } else {
          _i4 = _iterator4.next();
          if (_i4.done) break;
          _ref6 = _i4.value;
        }

        var unpluggedName = _ref6;

        var nmListing = yield (_fs || _load_fs()).readdir(path.join(unpluggedPath, unpluggedName, 'node_modules'));
        invariant(nmListing.length === 1, 'A single folder should be in the unplugged directory');

        var target = path.join(unpluggedPath, unpluggedName, `node_modules`, nmListing[0]);
        unpluggedPackages.set(unpluggedName, target);
      }

      return unpluggedPackages;
    });

    function listUnpluggedPackageFolders() {
      return _ref5.apply(this, arguments);
    }

    return listUnpluggedPackageFolders;
  }();

  /**
   * Execute lifecycle scripts in the specified directory. Ignoring when the --ignore-scripts flag has been
   * passed.
   */

  Config.prototype.executeLifecycleScript = function executeLifecycleScript(commandName, cwd) {
    if (this.ignoreScripts) {
      return (_promise || _load_promise()).default.resolve();
    } else {
      return (0, (_executeLifecycleScript || _load_executeLifecycleScript()).execFromManifest)(this, commandName, cwd || this.cwd);
    }
  };

  /**
   * Generate an absolute temporary filename location based on the input filename.
   */

  Config.prototype.getTemp = function getTemp(filename) {
    invariant(this.tempFolder, 'No temp folder');
    return path.join(this.tempFolder, filename);
  };

  /**
   * Remote packages may be cached in a file system to be available for offline installation.
   * Second time the same package needs to be installed it will be loaded from there.
   * Given a package's filename, return a path in the offline mirror location.
   */

  Config.prototype.getOfflineMirrorPath = function getOfflineMirrorPath(packageFilename) {
    var mirrorPath = void 0;

    var _arr = ['npm', 'yarn'];
    for (var _i5 = 0; _i5 < _arr.length; _i5++) {
      var _key2 = _arr[_i5];
      var _registry2 = this.registries[_key2];

      if (_registry2 == null) {
        continue;
      }

      var registryMirrorPath = _registry2.config['yarn-offline-mirror'];

      if (registryMirrorPath === false) {
        return null;
      }

      if (registryMirrorPath == null) {
        continue;
      }

      mirrorPath = registryMirrorPath;
    }

    if (mirrorPath == null) {
      return null;
    }

    if (packageFilename == null) {
      return mirrorPath;
    }

    return path.join(mirrorPath, path.basename(packageFilename));
  };

  /**
   * Checker whether the folder input is a valid module folder. We output a yarn metadata
   * file when we've successfully setup a folder so use this as a marker.
   */

  Config.prototype.isValidModuleDest = function () {
    var _ref7 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (dest) {
      if (!(yield (_fs || _load_fs()).exists(dest))) {
        return false;
      }

      if (!(yield (_fs || _load_fs()).exists(path.join(dest, (_constants || _load_constants()).METADATA_FILENAME)))) {
        return false;
      }

      return true;
    });

    function isValidModuleDest(_x3) {
      return _ref7.apply(this, arguments);
    }

    return isValidModuleDest;
  }();

  /**
   * Read package metadata and normalized package info.
   */

  Config.prototype.readPackageMetadata = function readPackageMetadata(dir) {
    var _this3 = this;

    return this.getCache(`metadata-${dir}`, (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* () {
      var metadata = yield _this3.readJson(path.join(dir, (_constants || _load_constants()).METADATA_FILENAME));
      var pkg = yield _this3.readManifest(dir, metadata.registry);

      return {
        package: pkg,
        artifacts: metadata.artifacts || [],
        hash: metadata.hash,
        remote: metadata.remote,
        registry: metadata.registry
      };
    }));
  };

  /**
   * Read normalized package info according yarn-metadata.json
   * throw an error if package.json was not found
   */

  Config.prototype.readManifest = function readManifest(dir, priorityRegistry) {
    var _this4 = this;

    var isRoot = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : false;

    return this.getCache(`manifest-${dir}`, (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* () {
      var manifest = yield _this4.maybeReadManifest(dir, priorityRegistry, isRoot);

      if (manifest) {
        return manifest;
      } else {
        throw new (_errors || _load_errors()).MessageError(_this4.reporter.lang('couldntFindPackagejson', dir), 'ENOENT');
      }
    }));
  };

  /**
   * try get the manifest file by looking
   * 1. manifest file in cache
   * 2. manifest file in registry
   */


  Config.prototype.maybeReadManifest = function () {
    var _ref10 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (dir, priorityRegistry) {
      var isRoot = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : false;

      var metadataLoc = path.join(dir, (_constants || _load_constants()).METADATA_FILENAME);

      if (yield (_fs || _load_fs()).exists(metadataLoc)) {
        var metadata = yield this.readJson(metadataLoc);

        if (!priorityRegistry) {
          priorityRegistry = metadata.priorityRegistry;
        }

        if (typeof metadata.manifest !== 'undefined') {
          return metadata.manifest;
        }
      }

      if (priorityRegistry) {
        var file = yield this.tryManifest(dir, priorityRegistry, isRoot);
        if (file) {
          return file;
        }
      }

      for (var _iterator5 = (0, (_keys || _load_keys()).default)((_index2 || _load_index2()).registries), _isArray5 = Array.isArray(_iterator5), _i6 = 0, _iterator5 = _isArray5 ? _iterator5 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator5);;) {
        var _ref11;

        if (_isArray5) {
          if (_i6 >= _iterator5.length) break;
          _ref11 = _iterator5[_i6++];
        } else {
          _i6 = _iterator5.next();
          if (_i6.done) break;
          _ref11 = _i6.value;
        }

        var _registry3 = _ref11;

        if (priorityRegistry === _registry3) {
          continue;
        }

        var _file = yield this.tryManifest(dir, _registry3, isRoot);
        if (_file) {
          return _file;
        }
      }

      return null;
    });

    function maybeReadManifest(_x5, _x6) {
      return _ref10.apply(this, arguments);
    }

    return maybeReadManifest;
  }();

  /**
   * Read the root manifest.
   */

  Config.prototype.readRootManifest = function readRootManifest() {
    return this.readManifest(this.cwd, 'npm', true);
  };

  /**
   * Try and find package info with the input directory and registry.
   */

  Config.prototype.tryManifest = function () {
    var _ref12 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (dir, registry, isRoot) {
      var filename = (_index2 || _load_index2()).registries[registry].filename;

      var loc = path.join(dir, filename);
      if (yield (_fs || _load_fs()).exists(loc)) {
        var data = yield this.readJson(loc);
        data._registry = registry;
        data._loc = loc;
        return (0, (_index || _load_index()).default)(data, dir, this, isRoot);
      } else {
        return null;
      }
    });

    function tryManifest(_x8, _x9, _x10) {
      return _ref12.apply(this, arguments);
    }

    return tryManifest;
  }();

  Config.prototype.findManifest = function () {
    var _ref13 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (dir, isRoot) {
      for (var _iterator6 = (_index2 || _load_index2()).registryNames, _isArray6 = Array.isArray(_iterator6), _i7 = 0, _iterator6 = _isArray6 ? _iterator6 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator6);;) {
        var _ref14;

        if (_isArray6) {
          if (_i7 >= _iterator6.length) break;
          _ref14 = _iterator6[_i7++];
        } else {
          _i7 = _iterator6.next();
          if (_i7.done) break;
          _ref14 = _i7.value;
        }

        var _registry4 = _ref14;

        var manifest = yield this.tryManifest(dir, _registry4, isRoot);

        if (manifest) {
          return manifest;
        }
      }

      return null;
    });

    function findManifest(_x11, _x12) {
      return _ref13.apply(this, arguments);
    }

    return findManifest;
  }();

  Config.prototype.findWorkspaceRoot = function () {
    var _ref15 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (initial) {
      var previous = null;
      var current = path.normalize(initial);
      if (!(yield (_fs || _load_fs()).exists(current))) {
        throw new (_errors || _load_errors()).MessageError(this.reporter.lang('folderMissing', current));
      }

      do {
        var manifest = yield this.findManifest(current, true);
        var ws = extractWorkspaces(manifest);
        if (ws && ws.packages) {
          var relativePath = path.relative(current, initial);
          if (relativePath === '' || micromatch([relativePath], ws.packages).length > 0) {
            return current;
          } else {
            return null;
          }
        }

        previous = current;
        current = path.dirname(current);
      } while (current !== previous);

      return null;
    });

    function findWorkspaceRoot(_x13) {
      return _ref15.apply(this, arguments);
    }

    return findWorkspaceRoot;
  }();

  Config.prototype.resolveWorkspaces = function () {
    var _ref16 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (root, rootManifest) {
      var _this5 = this;

      var workspaces = {};
      if (!this.workspacesEnabled) {
        return workspaces;
      }

      var ws = this.getWorkspaces(rootManifest, true);
      var patterns = ws && ws.packages ? ws.packages : [];

      if (!Array.isArray(patterns)) {
        throw new (_errors || _load_errors()).MessageError(this.reporter.lang('workspacesSettingMustBeArray'));
      }

      var registryFilenames = (_index2 || _load_index2()).registryNames.map(function (registryName) {
        return _this5.registries[registryName].constructor.filename;
      }).join('|');
      var trailingPattern = `/+(${registryFilenames})`;
      // anything under folder (node_modules) should be ignored, thus use the '**' instead of shallow match "*"
      var ignorePatterns = this.registryFolders.map(function (folder) {
        return `/${folder}/**/+(${registryFilenames})`;
      });

      var files = yield (_promise || _load_promise()).default.all(patterns.map(function (pattern) {
        return (_fs || _load_fs()).glob(pattern.replace(/\/?$/, trailingPattern), {
          cwd: root,
          ignore: ignorePatterns.map(function (ignorePattern) {
            return pattern.replace(/\/?$/, ignorePattern);
          })
        });
      }));

      for (var _iterator7 = new (_set || _load_set()).default((_ref18 = []).concat.apply(_ref18, files)), _isArray7 = Array.isArray(_iterator7), _i8 = 0, _iterator7 = _isArray7 ? _iterator7 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator7);;) {
        var _ref18;

        var _ref17;

        if (_isArray7) {
          if (_i8 >= _iterator7.length) break;
          _ref17 = _iterator7[_i8++];
        } else {
          _i8 = _iterator7.next();
          if (_i8.done) break;
          _ref17 = _i8.value;
        }

        var file = _ref17;

        var _loc = path.join(root, path.dirname(file));
        var manifest = yield this.findManifest(_loc, false);

        if (!manifest) {
          continue;
        }

        if (!manifest.name) {
          this.reporter.warn(this.reporter.lang('workspaceNameMandatory', _loc));
          continue;
        }
        if (!manifest.version) {
          this.reporter.warn(this.reporter.lang('workspaceVersionMandatory', _loc));
          continue;
        }

        if (Object.prototype.hasOwnProperty.call(workspaces, manifest.name)) {
          throw new (_errors || _load_errors()).MessageError(this.reporter.lang('workspaceNameDuplicate', manifest.name));
        }

        workspaces[manifest.name] = { loc: _loc, manifest };
      }

      return workspaces;
    });

    function resolveWorkspaces(_x14, _x15) {
      return _ref16.apply(this, arguments);
    }

    return resolveWorkspaces;
  }();

  // workspaces functions


  Config.prototype.getWorkspaces = function getWorkspaces(manifest) {
    var shouldThrow = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : false;

    if (!manifest || !this.workspacesEnabled) {
      return undefined;
    }

    var ws = extractWorkspaces(manifest);

    if (!ws) {
      return ws;
    }

    // validate eligibility
    var wsCopy = (0, (_extends2 || _load_extends()).default)({}, ws);
    var warnings = [];
    var errors = [];

    // packages
    if (wsCopy.packages && wsCopy.packages.length > 0 && !manifest.private) {
      errors.push(this.reporter.lang('workspacesRequirePrivateProjects'));
      wsCopy = undefined;
    }
    // nohoist
    if (wsCopy && wsCopy.nohoist && wsCopy.nohoist.length > 0) {
      if (!this.workspacesNohoistEnabled) {
        warnings.push(this.reporter.lang('workspacesNohoistDisabled', manifest.name));
        wsCopy.nohoist = undefined;
      } else if (!manifest.private) {
        errors.push(this.reporter.lang('workspacesNohoistRequirePrivatePackages', manifest.name));
        wsCopy.nohoist = undefined;
      }
    }

    if (errors.length > 0 && shouldThrow) {
      throw new (_errors || _load_errors()).MessageError(errors.join('\n'));
    }

    var msg = errors.concat(warnings).join('\n');
    if (msg.length > 0) {
      this.reporter.warn(msg);
    }

    return wsCopy;
  };

  /**
   * Description
   */

  Config.prototype.getFolder = function getFolder(pkg) {
    var registryName = pkg._registry;
    if (!registryName) {
      var ref = pkg._reference;
      invariant(ref, 'expected reference');
      registryName = ref.registry;
    }
    return this.registries[registryName].folder;
  };

  /**
   * Get root manifests.
   */

  Config.prototype.getRootManifests = function () {
    var _ref19 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* () {
      var manifests = {};
      for (var _iterator8 = (_index2 || _load_index2()).registryNames, _isArray8 = Array.isArray(_iterator8), _i9 = 0, _iterator8 = _isArray8 ? _iterator8 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator8);;) {
        var _ref20;

        if (_isArray8) {
          if (_i9 >= _iterator8.length) break;
          _ref20 = _iterator8[_i9++];
        } else {
          _i9 = _iterator8.next();
          if (_i9.done) break;
          _ref20 = _i9.value;
        }

        var _registryName = _ref20;

        var _registry5 = (_index2 || _load_index2()).registries[_registryName];
        var jsonLoc = path.join(this.cwd, _registry5.filename);

        var _object = {};
        var _exists = false;
        var _indent = void 0;
        if (yield (_fs || _load_fs()).exists(jsonLoc)) {
          _exists = true;

          var info = yield this.readJson(jsonLoc, (_fs || _load_fs()).readJsonAndFile);
          _object = info.object;
          _indent = detectIndent(info.content).indent || undefined;
        }
        manifests[_registryName] = { loc: jsonLoc, object: _object, exists: _exists, indent: _indent };
      }
      return manifests;
    });

    function getRootManifests() {
      return _ref19.apply(this, arguments);
    }

    return getRootManifests;
  }();

  /**
   * Save root manifests.
   */

  Config.prototype.saveRootManifests = function () {
    var _ref21 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (manifests) {
      for (var _iterator9 = (_index2 || _load_index2()).registryNames, _isArray9 = Array.isArray(_iterator9), _i10 = 0, _iterator9 = _isArray9 ? _iterator9 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator9);;) {
        var _ref22;

        if (_isArray9) {
          if (_i10 >= _iterator9.length) break;
          _ref22 = _iterator9[_i10++];
        } else {
          _i10 = _iterator9.next();
          if (_i10.done) break;
          _ref22 = _i10.value;
        }

        var _registryName2 = _ref22;
        var _manifests$_registryN = manifests[_registryName2],
            _loc2 = _manifests$_registryN.loc,
            _object2 = _manifests$_registryN.object,
            _exists2 = _manifests$_registryN.exists,
            _indent2 = _manifests$_registryN.indent;

        if (!_exists2 && !(0, (_keys || _load_keys()).default)(_object2).length) {
          continue;
        }

        for (var _iterator10 = (_constants || _load_constants()).DEPENDENCY_TYPES, _isArray10 = Array.isArray(_iterator10), _i11 = 0, _iterator10 = _isArray10 ? _iterator10 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator10);;) {
          var _ref23;

          if (_isArray10) {
            if (_i11 >= _iterator10.length) break;
            _ref23 = _iterator10[_i11++];
          } else {
            _i11 = _iterator10.next();
            if (_i11.done) break;
            _ref23 = _i11.value;
          }

          var field = _ref23;

          if (_object2[field]) {
            _object2[field] = sortObject(_object2[field]);
          }
        }

        yield (_fs || _load_fs()).writeFilePreservingEol(_loc2, (0, (_stringify || _load_stringify()).default)(_object2, null, _indent2 || (_constants || _load_constants()).DEFAULT_INDENT) + '\n');
      }
    });

    function saveRootManifests(_x17) {
      return _ref21.apply(this, arguments);
    }

    return saveRootManifests;
  }();

  /**
   * Call the passed factory (defaults to fs.readJson) and rethrow a pretty error message if it was the result
   * of a syntax error.
   */

  Config.prototype.readJson = function readJson(loc) {
    var factory = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : (_fs || _load_fs()).readJson;

    try {
      return factory(loc);
    } catch (err) {
      if (err instanceof SyntaxError) {
        throw new (_errors || _load_errors()).MessageError(this.reporter.lang('jsonError', loc, err.message));
      } else {
        throw err;
      }
    }
  };

  Config.create = function () {
    var _ref24 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* () {
      var opts = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {};
      var reporter = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : new (_index3 || _load_index3()).NoopReporter();

      var config = new Config(reporter);
      yield config.init(opts);
      return config;
    });

    function create() {
      return _ref24.apply(this, arguments);
    }

    return create;
  }();

  return Config;
}();

exports.default = Config;
function extractWorkspaces(manifest) {
  if (!manifest || !manifest.workspaces) {
    return undefined;
  }

  if (Array.isArray(manifest.workspaces)) {
    return { packages: manifest.workspaces };
  }

  if (manifest.workspaces.packages && Array.isArray(manifest.workspaces.packages) || manifest.workspaces.nohoist && Array.isArray(manifest.workspaces.nohoist)) {
    return manifest.workspaces;
  }

  return undefined;
}

/***/ 
