// yarn@1.22.22 lib/cli.js - webpack module 154

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.run = exports.Add = undefined;

var _keys;

function _load_keys() {
  return _keys = _interopRequireDefault(require("./14.js"));
}

var _set;

function _load_set() {
  return _set = _interopRequireDefault(require("./16.js"));
}

var _asyncToGenerator2;

function _load_asyncToGenerator() {
  return _asyncToGenerator2 = _interopRequireDefault(require("./2.js"));
}

var _getIterator2;

function _load_getIterator() {
  return _getIterator2 = _interopRequireDefault(require("./4.js"));
}

var _extends2;

function _load_extends() {
  return _extends2 = _interopRequireDefault(require("./24.js"));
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
  var _ref13 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (config, reporter, flags, args) {
    if (!args.length) {
      throw new (_errors || _load_errors()).MessageError(reporter.lang('missingAddDependencies'));
    }

    var lockfile = yield (_lockfile || _load_lockfile()).default.fromDirectory(config.lockfileFolder, reporter);

    yield (0, (_install || _load_install()).wrapLifecycle)(config, flags, (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* () {
      var install = new Add(args, flags, config, reporter, lockfile);
      yield install.init();
    }));
  });

  return function run(_x5, _x6, _x7, _x8) {
    return _ref13.apply(this, arguments);
  };
}();

exports.hasWrapper = hasWrapper;
exports.setFlags = setFlags;

var _lockfile;

function _load_lockfile() {
  return _lockfile = _interopRequireDefault(require("./25.js"));
}

var _normalizePattern2;

function _load_normalizePattern() {
  return _normalizePattern2 = require("./52.js");
}

var _workspaceLayout;

function _load_workspaceLayout() {
  return _workspaceLayout = _interopRequireDefault(require("./87.js"));
}

var _index;

function _load_index() {
  return _index = require("./75.js");
}

var _list;

function _load_list() {
  return _list = require("./294.js");
}

var _install;

function _load_install() {
  return _install = require("./41.js");
}

var _errors;

function _load_errors() {
  return _errors = require("./6.js");
}

var _constants;

function _load_constants() {
  return _constants = _interopRequireWildcard(require("./13.js"));
}

var _fs;

function _load_fs() {
  return _fs = _interopRequireWildcard(require("./8.js"));
}

var _invariant;

function _load_invariant() {
  return _invariant = _interopRequireDefault(require("./15.js"));
}

var _path;

function _load_path() {
  return _path = _interopRequireDefault(require("path"));
}

var _semver;

function _load_semver() {
  return _semver = _interopRequireDefault(require("./27.js"));
}

function _interopRequireWildcard(obj) { if (obj && obj.__esModule) { return obj; } else { var newObj = {}; if (obj != null) { for (var key in obj) { if (Object.prototype.hasOwnProperty.call(obj, key)) newObj[key] = obj[key]; } } newObj.default = obj; return newObj; } }

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var SILENCE_DEPENDENCY_TYPE_WARNINGS = ['upgrade', 'upgrade-interactive'];

var Add = exports.Add = function (_Install) {
  (0, (_inherits2 || _load_inherits()).default)(Add, _Install);

  function Add(args, flags, config, reporter, lockfile) {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, Add);

    var workspaceRootIsCwd = config.cwd === config.lockfileFolder;
    var _flags = flags ? (0, (_extends2 || _load_extends()).default)({}, flags, { workspaceRootIsCwd }) : { workspaceRootIsCwd };

    var _this = (0, (_possibleConstructorReturn2 || _load_possibleConstructorReturn()).default)(this, _Install.call(this, _flags, config, reporter, lockfile));

    _this.args = args;
    // only one flag is supported, so we can figure out which one was passed to `yarn add`
    _this.flagToOrigin = [flags.dev && 'devDependencies', flags.optional && 'optionalDependencies', flags.peer && 'peerDependencies', 'dependencies'].filter(Boolean).shift();
    return _this;
  }

  /**
   * TODO
   */

  Add.prototype.prepareRequests = function prepareRequests(requests) {
    var requestsWithArgs = requests.slice();

    for (var _iterator = this.args, _isArray = Array.isArray(_iterator), _i = 0, _iterator = _isArray ? _iterator : (0, (_getIterator2 || _load_getIterator()).default)(_iterator);;) {
      var _ref;

      if (_isArray) {
        if (_i >= _iterator.length) break;
        _ref = _iterator[_i++];
      } else {
        _i = _iterator.next();
        if (_i.done) break;
        _ref = _i.value;
      }

      var _pattern = _ref;

      requestsWithArgs.push({
        pattern: _pattern,
        registry: 'npm',
        optional: false
      });
    }
    return requestsWithArgs;
  };

  /**
   * returns version for a pattern based on Manifest
   */


  Add.prototype.getPatternVersion = function getPatternVersion(pattern, pkg) {
    var tilde = this.flags.tilde;
    var configPrefix = String(this.config.getOption('save-prefix'));
    var exact = this.flags.exact || Boolean(this.config.getOption('save-exact')) || configPrefix === '';

    var _normalizePattern = (0, (_normalizePattern2 || _load_normalizePattern()).normalizePattern)(pattern),
        hasVersion = _normalizePattern.hasVersion,
        range = _normalizePattern.range;

    var version = void 0;

    if ((0, (_index || _load_index()).getExoticResolver)(pattern)) {
      // wasn't a name/range tuple so this is just a raw exotic pattern
      version = pattern;
    } else if (hasVersion && range && ((_semver || _load_semver()).default.satisfies(pkg.version, range) || (0, (_index || _load_index()).getExoticResolver)(range))) {
      // if the user specified a range then use it verbatim
      version = range;
    }

    if (!version || (_semver || _load_semver()).default.valid(version)) {
      var prefix = configPrefix || '^';

      if (tilde) {
        prefix = '~';
      } else if (version || exact) {
        prefix = '';
      }
      version = `${prefix}${pkg.version}`;
    }

    return version;
  };

  Add.prototype.preparePatterns = function preparePatterns(patterns) {
    var preparedPatterns = patterns.slice();
    for (var _iterator2 = this.resolver.dedupePatterns(this.args), _isArray2 = Array.isArray(_iterator2), _i2 = 0, _iterator2 = _isArray2 ? _iterator2 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator2);;) {
      var _ref2;

      if (_isArray2) {
        if (_i2 >= _iterator2.length) break;
        _ref2 = _iterator2[_i2++];
      } else {
        _i2 = _iterator2.next();
        if (_i2.done) break;
        _ref2 = _i2.value;
      }

      var _pattern2 = _ref2;

      var pkg = this.resolver.getResolvedPattern(_pattern2);
      (0, (_invariant || _load_invariant()).default)(pkg, `missing package ${_pattern2}`);
      var _version = this.getPatternVersion(_pattern2, pkg);
      var newPattern = `${pkg.name}@${_version}`;
      preparedPatterns.push(newPattern);
      this.addedPatterns.push(newPattern);
      if (newPattern === _pattern2) {
        continue;
      }
      this.resolver.replacePattern(_pattern2, newPattern);
    }
    return preparedPatterns;
  };

  Add.prototype.preparePatternsForLinking = function preparePatternsForLinking(patterns, cwdManifest, cwdIsRoot) {
    // remove the newly added patterns if cwd != root and update the in-memory package dependency instead
    if (cwdIsRoot) {
      return patterns;
    }

    var manifest = void 0;
    var cwdPackage = `${cwdManifest.name}@${cwdManifest.version}`;
    try {
      manifest = this.resolver.getStrictResolvedPattern(cwdPackage);
    } catch (e) {
      this.reporter.warn(this.reporter.lang('unknownPackage', cwdPackage));
      return patterns;
    }

    var newPatterns = patterns;
    this._iterateAddedPackages(function (pattern, registry, dependencyType, pkgName, version) {
      // remove added package from patterns list
      var filtered = newPatterns.filter(function (p) {
        return p !== pattern;
      });
      (0, (_invariant || _load_invariant()).default)(newPatterns.length - filtered.length > 0, `expect added pattern '${pattern}' in the list: ${patterns.toString()}`);
      newPatterns = filtered;

      // add new package into in-memory manifest so they can be linked properly
      manifest[dependencyType] = manifest[dependencyType] || {};
      if (manifest[dependencyType][pkgName] === version) {
        // package already existed
        return;
      }

      // update dependencies in the manifest
      (0, (_invariant || _load_invariant()).default)(manifest._reference, 'manifest._reference should not be null');
      var ref = manifest._reference;

      ref['dependencies'] = ref['dependencies'] || [];
      ref['dependencies'].push(pattern);
    });

    return newPatterns;
  };

  Add.prototype.bailout = function () {
    var _ref3 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (patterns, workspaceLayout) {
      var lockfileCache = this.lockfile.cache;
      if (!lockfileCache) {
        return false;
      }
      var match = yield this.integrityChecker.check(patterns, lockfileCache, this.flags, workspaceLayout);
      var haveLockfile = yield (_fs || _load_fs()).exists((_path || _load_path()).default.join(this.config.lockfileFolder, (_constants || _load_constants()).LOCKFILE_FILENAME));
      if (match.integrityFileMissing && haveLockfile) {
        // Integrity file missing, force script installations
        this.scripts.setForce(true);
      }
      return false;
    });

    function bailout(_x, _x2) {
      return _ref3.apply(this, arguments);
    }

    return bailout;
  }();

  /**
   * Description
   */

  Add.prototype.init = function () {
    var _ref4 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* () {
      var isWorkspaceRoot = this.config.workspaceRootFolder && this.config.cwd === this.config.workspaceRootFolder;

      // running "yarn add something" in a workspace root is often a mistake
      if (isWorkspaceRoot && !this.flags.ignoreWorkspaceRootCheck) {
        throw new (_errors || _load_errors()).MessageError(this.reporter.lang('workspacesAddRootCheck'));
      }

      this.addedPatterns = [];
      var patterns = yield (_install || _load_install()).Install.prototype.init.call(this);
      yield this.maybeOutputSaveTree(patterns);
      return patterns;
    });

    function init() {
      return _ref4.apply(this, arguments);
    }

    return init;
  }();

  Add.prototype.applyChanges = function () {
    var _ref5 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (manifests) {
      var _this2 = this;

      yield (_install || _load_install()).Install.prototype.applyChanges.call(this, manifests);

      // fill rootPatternsToOrigin without `excludePatterns`
      yield (_install || _load_install()).Install.prototype.fetchRequestFromCwd.call(this);

      this._iterateAddedPackages(function (pattern, registry, dependencyType, pkgName, version) {
        // add it to manifest
        var object = manifests[registry].object;


        object[dependencyType] = object[dependencyType] || {};
        object[dependencyType][pkgName] = version;
        if (SILENCE_DEPENDENCY_TYPE_WARNINGS.indexOf(_this2.config.commandName) === -1 && dependencyType !== _this2.flagToOrigin) {
          _this2.reporter.warn(_this2.reporter.lang('moduleAlreadyInManifest', pkgName, dependencyType, _this2.flagToOrigin));
        }
      });

      return true;
    });

    function applyChanges(_x3) {
      return _ref5.apply(this, arguments);
    }

    return applyChanges;
  }();

  /**
   * Description
   */

  Add.prototype.fetchRequestFromCwd = function fetchRequestFromCwd() {
    return (_install || _load_install()).Install.prototype.fetchRequestFromCwd.call(this, this.args);
  };

  /**
   * Output a tree of any newly added dependencies.
   */

  Add.prototype.maybeOutputSaveTree = function () {
    var _ref6 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (patterns) {
      // don't limit the shown tree depth
      var opts = {
        reqDepth: 0
      };

      // restore the original patterns
      var merged = [].concat(patterns, this.addedPatterns);

      var _ref7 = yield (0, (_list || _load_list()).buildTree)(this.resolver, this.linker, merged, opts, true, true),
          trees = _ref7.trees,
          count = _ref7.count;

      if (count === 1) {
        this.reporter.success(this.reporter.lang('savedNewDependency'));
      } else {
        this.reporter.success(this.reporter.lang('savedNewDependencies', count));
      }

      if (!count) {
        return;
      }

      var resolverPatterns = new (_set || _load_set()).default();
      for (var _iterator3 = patterns, _isArray3 = Array.isArray(_iterator3), _i3 = 0, _iterator3 = _isArray3 ? _iterator3 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator3);;) {
        var _ref8;

        if (_isArray3) {
          if (_i3 >= _iterator3.length) break;
          _ref8 = _iterator3[_i3++];
        } else {
          _i3 = _iterator3.next();
          if (_i3.done) break;
          _ref8 = _i3.value;
        }

        var _pattern3 = _ref8;

        var _ref10 = this.resolver.getResolvedPattern(_pattern3) || {},
            _version2 = _ref10.version,
            name = _ref10.name;

        resolverPatterns.add(`${name}@${_version2}`);
      }
      var directRequireDependencies = trees.filter(function (_ref9) {
        var name = _ref9.name;
        return resolverPatterns.has(name);
      });

      this.reporter.info(this.reporter.lang('directDependencies'));
      this.reporter.tree('newDirectDependencies', directRequireDependencies);
      this.reporter.info(this.reporter.lang('allDependencies'));
      this.reporter.tree('newAllDependencies', trees);
    });

    function maybeOutputSaveTree(_x4) {
      return _ref6.apply(this, arguments);
    }

    return maybeOutputSaveTree;
  }();

  /**
   * Save added packages to manifest if any of the --save flags were used.
   */

  Add.prototype.savePackages = function () {
    var _ref11 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* () {});

    function savePackages() {
      return _ref11.apply(this, arguments);
    }

    return savePackages;
  }();

  Add.prototype._iterateAddedPackages = function _iterateAddedPackages(f) {
    var _this3 = this;

    var patternOrigins = (0, (_keys || _load_keys()).default)(this.rootPatternsToOrigin);

    // add new patterns to their appropriate registry manifest

    var _loop = function _loop(_pattern4) {
      var pkg = _this3.resolver.getResolvedPattern(_pattern4);
      (0, (_invariant || _load_invariant()).default)(pkg, `missing package ${_pattern4}`);
      var version = _this3.getPatternVersion(_pattern4, pkg);
      var ref = pkg._reference;
      (0, (_invariant || _load_invariant()).default)(ref, 'expected package reference');
      // lookup the package to determine dependency type; used during `yarn upgrade`
      var depType = patternOrigins.reduce(function (acc, prev) {
        if (prev.indexOf(`${pkg.name}@`) === 0) {
          return _this3.rootPatternsToOrigin[prev];
        }
        return acc;
      }, null);

      // depType is calculated when `yarn upgrade` command is used
      var target = depType || _this3.flagToOrigin;

      f(_pattern4, ref.registry, target, pkg.name, version);
    };

    for (var _iterator4 = this.addedPatterns, _isArray4 = Array.isArray(_iterator4), _i4 = 0, _iterator4 = _isArray4 ? _iterator4 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator4);;) {
      var _ref12;

      if (_isArray4) {
        if (_i4 >= _iterator4.length) break;
        _ref12 = _iterator4[_i4++];
      } else {
        _i4 = _iterator4.next();
        if (_i4.done) break;
        _ref12 = _i4.value;
      }

      var _pattern4 = _ref12;

      _loop(_pattern4);
    }
  };

  return Add;
}((_install || _load_install()).Install);

function hasWrapper(commander) {
  return true;
}

function setFlags(commander) {
  commander.description('Installs a package and any packages that it depends on.');
  commander.usage('add [packages ...] [flags]');
  commander.option('-W, --ignore-workspace-root-check', 'required to run yarn add inside a workspace root');
  commander.option('-D, --dev', 'save package to your `devDependencies`');
  commander.option('-P, --peer', 'save package to your `peerDependencies`');
  commander.option('-O, --optional', 'save package to your `optionalDependencies`');
  commander.option('-E, --exact', 'install exact version');
  commander.option('-T, --tilde', 'install most recent release with the same minor version');
  commander.option('-A, --audit', 'Run vulnerability audit on installed packages');
}

/***/ 
