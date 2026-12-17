// yarn@1.22.22 lib/cli.js - webpack module 513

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

var _classCallCheck2;

function _load_classCallCheck() {
  return _classCallCheck2 = _interopRequireDefault(require("./3.js"));
}

var _config;

function _load_config() {
  return _config = _interopRequireDefault(require("./150.js"));
}

var _executeLifecycleScript;

function _load_executeLifecycleScript() {
  return _executeLifecycleScript = _interopRequireDefault(require("./100.js"));
}

var _crypto;

function _load_crypto() {
  return _crypto = _interopRequireWildcard(require("./158.js"));
}

var _fs;

function _load_fs() {
  return _fs = _interopRequireWildcard(require("./8.js"));
}

var _packageNameUtils;

function _load_packageNameUtils() {
  return _packageNameUtils = require("./208.js");
}

var _pack;

function _load_pack() {
  return _pack = require("./155.js");
}

function _interopRequireWildcard(obj) { if (obj && obj.__esModule) { return obj; } else { var newObj = {}; if (obj != null) { for (var key in obj) { if (Object.prototype.hasOwnProperty.call(obj, key)) newObj[key] = obj[key]; } } newObj.default = obj; return newObj; } }

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var fs = require("fs");

var invariant = require("./15.js");
var path = require("path");

var INSTALL_STAGES = ['preinstall', 'install', 'postinstall'];

var PackageInstallScripts = function () {
  function PackageInstallScripts(config, resolver, force) {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, PackageInstallScripts);

    this.installed = 0;
    this.resolver = resolver;
    this.reporter = config.reporter;
    this.config = config;
    this.force = force;
    this.artifacts = {};
  }

  PackageInstallScripts.prototype.setForce = function setForce(force) {
    this.force = force;
  };

  PackageInstallScripts.prototype.setArtifacts = function setArtifacts(artifacts) {
    this.artifacts = artifacts;
  };

  PackageInstallScripts.prototype.getArtifacts = function getArtifacts() {
    return this.artifacts;
  };

  PackageInstallScripts.prototype.getInstallCommands = function getInstallCommands(pkg) {
    var scripts = pkg.scripts;
    if (scripts) {
      var cmds = [];
      for (var _iterator = INSTALL_STAGES, _isArray = Array.isArray(_iterator), _i = 0, _iterator = _isArray ? _iterator : (0, (_getIterator2 || _load_getIterator()).default)(_iterator);;) {
        var _ref;

        if (_isArray) {
          if (_i >= _iterator.length) break;
          _ref = _iterator[_i++];
        } else {
          _i = _iterator.next();
          if (_i.done) break;
          _ref = _i.value;
        }

        var stage = _ref;

        var cmd = scripts[stage];
        if (cmd) {
          cmds.push([stage, cmd]);
        }
      }
      return cmds;
    } else {
      return [];
    }
  };

  PackageInstallScripts.prototype.walk = function () {
    var _ref2 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (loc) {
      var files = yield (_fs || _load_fs()).walk(loc, null, new (_set || _load_set()).default(this.config.registryFolders));
      var mtimes = new (_map || _load_map()).default();
      for (var _iterator2 = files, _isArray2 = Array.isArray(_iterator2), _i2 = 0, _iterator2 = _isArray2 ? _iterator2 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator2);;) {
        var _ref3;

        if (_isArray2) {
          if (_i2 >= _iterator2.length) break;
          _ref3 = _iterator2[_i2++];
        } else {
          _i2 = _iterator2.next();
          if (_i2.done) break;
          _ref3 = _i2.value;
        }

        var file = _ref3;

        mtimes.set(file.relative, file.mtime);
      }
      return mtimes;
    });

    function walk(_x) {
      return _ref2.apply(this, arguments);
    }

    return walk;
  }();

  PackageInstallScripts.prototype.saveBuildArtifacts = function () {
    var _ref4 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (loc, pkg, beforeFiles, spinner) {
      var afterFiles = yield this.walk(loc);

      // work out what files have been created/modified
      var buildArtifacts = [];
      for (var _iterator3 = afterFiles, _isArray3 = Array.isArray(_iterator3), _i3 = 0, _iterator3 = _isArray3 ? _iterator3 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator3);;) {
        var _ref6;

        if (_isArray3) {
          if (_i3 >= _iterator3.length) break;
          _ref6 = _iterator3[_i3++];
        } else {
          _i3 = _iterator3.next();
          if (_i3.done) break;
          _ref6 = _i3.value;
        }

        var _ref5 = _ref6;
        var file = _ref5[0];
        var mtime = _ref5[1];

        if (!beforeFiles.has(file) || beforeFiles.get(file) !== mtime) {
          buildArtifacts.push(file);
        }
      }

      if (!buildArtifacts.length) {
        // nothing else to do here since we have no build artifacts
        return;
      }

      // set build artifacts
      var ref = pkg._reference;
      invariant(ref, 'expected reference');
      this.artifacts[`${pkg.name}@${pkg.version}`] = buildArtifacts;
    });

    function saveBuildArtifacts(_x2, _x3, _x4, _x5) {
      return _ref4.apply(this, arguments);
    }

    return saveBuildArtifacts;
  }();

  PackageInstallScripts.prototype.install = function () {
    var _ref7 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (cmds, pkg, spinner) {
      var _this = this;

      var ref = pkg._reference;
      invariant(ref, 'expected reference');
      var locs = ref.locations;

      var updateProgress = void 0;

      if (cmds.length > 0) {
        updateProgress = function updateProgress(data) {
          var dataStr = data.toString() // turn buffer into string
          .trim(); // trim whitespace

          invariant(spinner && spinner.tick, 'We should have spinner and its ticker here');
          if (dataStr) {
            spinner.tick(dataStr
            // Only get the last line
            .substr(dataStr.lastIndexOf('\n') + 1)
            // change tabs to spaces as they can interfere with the console
            .replace(/\t/g, ' '));
          }
        };
      }

      try {
        var _loop = function* _loop(stage, cmd) {
          yield (_promise || _load_promise()).default.all(locs.map(function () {
            var _ref10 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (loc) {
              var _ref11 = yield (0, (_executeLifecycleScript || _load_executeLifecycleScript()).default)({
                stage,
                config: _this.config,
                cwd: loc,
                cmd,
                isInteractive: false,
                updateProgress
              }),
                  stdout = _ref11.stdout;

              _this.reporter.verbose(stdout);
            });

            return function (_x9) {
              return _ref10.apply(this, arguments);
            };
          }()));
        };

        for (var _iterator4 = cmds, _isArray4 = Array.isArray(_iterator4), _i4 = 0, _iterator4 = _isArray4 ? _iterator4 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator4);;) {
          var _ref9;

          if (_isArray4) {
            if (_i4 >= _iterator4.length) break;
            _ref9 = _iterator4[_i4++];
          } else {
            _i4 = _iterator4.next();
            if (_i4.done) break;
            _ref9 = _i4.value;
          }

          var _ref8 = _ref9;
          var stage = _ref8[0];
          var cmd = _ref8[1];
          yield* _loop(stage, cmd);
        }
      } catch (err) {
        err.message = `${locs.join(', ')}: ${err.message}`;

        invariant(ref, 'expected reference');

        if (ref.optional) {
          ref.ignore = true;
          ref.incompatible = true;
          this.reporter.warn(this.reporter.lang('optionalModuleScriptFail', err.message));
          this.reporter.info(this.reporter.lang('optionalModuleFail'));

          // Cleanup node_modules
          try {
            yield (_promise || _load_promise()).default.all(locs.map(function () {
              var _ref12 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (loc) {
                yield (_fs || _load_fs()).unlink(loc);
              });

              return function (_x10) {
                return _ref12.apply(this, arguments);
              };
            }()));
          } catch (e) {
            this.reporter.error(this.reporter.lang('optionalModuleCleanupFail', e.message));
          }
        } else {
          throw err;
        }
      }
    });

    function install(_x6, _x7, _x8) {
      return _ref7.apply(this, arguments);
    }

    return install;
  }();

  PackageInstallScripts.prototype.packageCanBeInstalled = function packageCanBeInstalled(pkg) {
    var cmds = this.getInstallCommands(pkg);
    if (!cmds.length) {
      return false;
    }
    if (this.config.packBuiltPackages && pkg.prebuiltVariants) {
      for (var variant in pkg.prebuiltVariants) {
        if (pkg._remote && pkg._remote.reference && pkg._remote.reference.indexOf(variant) !== -1) {
          return false;
        }
      }
    }
    var ref = pkg._reference;
    invariant(ref, 'Missing package reference');
    if (!ref.fresh && !this.force) {
      // this package hasn't been touched
      return false;
    }

    // Don't run lifecycle scripts for hoisted packages
    if (!ref.locations.length) {
      return false;
    }

    // we haven't actually written this module out
    if (ref.ignore) {
      return false;
    }
    return true;
  };

  PackageInstallScripts.prototype.runCommand = function () {
    var _ref13 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (spinner, pkg) {
      var cmds = this.getInstallCommands(pkg);
      spinner.setPrefix(++this.installed, pkg.name);
      yield this.install(cmds, pkg, spinner);
    });

    function runCommand(_x11, _x12) {
      return _ref13.apply(this, arguments);
    }

    return runCommand;
  }();

  // detect if there is a circularDependency in the dependency tree


  PackageInstallScripts.prototype.detectCircularDependencies = function detectCircularDependencies(root, seenManifests, pkg) {
    var ref = pkg._reference;
    invariant(ref, 'expected reference');

    var deps = ref.dependencies;
    for (var _iterator5 = deps, _isArray5 = Array.isArray(_iterator5), _i5 = 0, _iterator5 = _isArray5 ? _iterator5 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator5);;) {
      var _ref14;

      if (_isArray5) {
        if (_i5 >= _iterator5.length) break;
        _ref14 = _iterator5[_i5++];
      } else {
        _i5 = _iterator5.next();
        if (_i5.done) break;
        _ref14 = _i5.value;
      }

      var dep = _ref14;

      var pkgDep = this.resolver.getStrictResolvedPattern(dep);
      if (seenManifests.has(pkgDep)) {
        // there is a cycle but not with the root
        continue;
      }
      seenManifests.add(pkgDep);
      // found a dependency pointing to root
      if (pkgDep == root) {
        return true;
      }
      if (this.detectCircularDependencies(root, seenManifests, pkgDep)) {
        return true;
      }
    }
    return false;
  };

  // find the next package to be installed


  PackageInstallScripts.prototype.findInstallablePackage = function findInstallablePackage(workQueue, installed) {
    for (var _iterator6 = workQueue, _isArray6 = Array.isArray(_iterator6), _i6 = 0, _iterator6 = _isArray6 ? _iterator6 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator6);;) {
      var _ref15;

      if (_isArray6) {
        if (_i6 >= _iterator6.length) break;
        _ref15 = _iterator6[_i6++];
      } else {
        _i6 = _iterator6.next();
        if (_i6.done) break;
        _ref15 = _i6.value;
      }

      var pkg = _ref15;

      var ref = pkg._reference;
      invariant(ref, 'expected reference');
      var deps = ref.dependencies;

      var dependenciesFulfilled = true;
      for (var _iterator7 = deps, _isArray7 = Array.isArray(_iterator7), _i7 = 0, _iterator7 = _isArray7 ? _iterator7 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator7);;) {
        var _ref16;

        if (_isArray7) {
          if (_i7 >= _iterator7.length) break;
          _ref16 = _iterator7[_i7++];
        } else {
          _i7 = _iterator7.next();
          if (_i7.done) break;
          _ref16 = _i7.value;
        }

        var dep = _ref16;

        var pkgDep = this.resolver.getStrictResolvedPattern(dep);
        if (!installed.has(pkgDep)) {
          dependenciesFulfilled = false;
          break;
        }
      }

      // all dependencies are installed
      if (dependenciesFulfilled) {
        return pkg;
      }

      // detect circular dependency, mark this pkg as installable to break the circle
      if (this.detectCircularDependencies(pkg, new (_set || _load_set()).default(), pkg)) {
        return pkg;
      }
    }
    return null;
  };

  PackageInstallScripts.prototype.worker = function () {
    var _ref17 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (spinner, workQueue, installed, waitQueue) {
      while (workQueue.size > 0) {
        // find a installable package
        var pkg = this.findInstallablePackage(workQueue, installed);

        // can't find a package to install, register into waitQueue
        if (pkg == null) {
          spinner.clear();
          yield new (_promise || _load_promise()).default(function (resolve) {
            return waitQueue.add(resolve);
          });
          continue;
        }

        // found a package to install
        workQueue.delete(pkg);
        if (this.packageCanBeInstalled(pkg)) {
          yield this.runCommand(spinner, pkg);
        }
        installed.add(pkg);
        for (var _iterator8 = waitQueue, _isArray8 = Array.isArray(_iterator8), _i8 = 0, _iterator8 = _isArray8 ? _iterator8 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator8);;) {
          var _ref18;

          if (_isArray8) {
            if (_i8 >= _iterator8.length) break;
            _ref18 = _iterator8[_i8++];
          } else {
            _i8 = _iterator8.next();
            if (_i8.done) break;
            _ref18 = _i8.value;
          }

          var workerResolve = _ref18;

          workerResolve();
        }
        waitQueue.clear();
      }
    });

    function worker(_x13, _x14, _x15, _x16) {
      return _ref17.apply(this, arguments);
    }

    return worker;
  }();

  PackageInstallScripts.prototype.init = function () {
    var _ref19 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (seedPatterns) {
      var _this2 = this;

      var workQueue = new (_set || _load_set()).default();
      var installed = new (_set || _load_set()).default();
      var pkgs = this.resolver.getTopologicalManifests(seedPatterns);
      var installablePkgs = 0;
      // A map to keep track of what files exist before installation
      var beforeFilesMap = new (_map || _load_map()).default();
      for (var _iterator9 = pkgs, _isArray9 = Array.isArray(_iterator9), _i9 = 0, _iterator9 = _isArray9 ? _iterator9 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator9);;) {
        var _ref20;

        if (_isArray9) {
          if (_i9 >= _iterator9.length) break;
          _ref20 = _iterator9[_i9++];
        } else {
          _i9 = _iterator9.next();
          if (_i9.done) break;
          _ref20 = _i9.value;
        }

        var pkg = _ref20;

        if (this.packageCanBeInstalled(pkg)) {
          var ref = pkg._reference;
          invariant(ref, 'expected reference');
          yield (_promise || _load_promise()).default.all(ref.locations.map(function () {
            var _ref25 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (loc) {
              beforeFilesMap.set(loc, (yield _this2.walk(loc)));
              installablePkgs += 1;
            });

            return function (_x21) {
              return _ref25.apply(this, arguments);
            };
          }()));
        }
        workQueue.add(pkg);
      }

      var set = this.reporter.activitySet(installablePkgs, Math.min(installablePkgs, this.config.childConcurrency));

      // waitQueue acts like a semaphore to allow workers to register to be notified
      // when there are more work added to the work queue
      var waitQueue = new (_set || _load_set()).default();
      yield (_promise || _load_promise()).default.all(set.spinners.map(function (spinner) {
        return _this2.worker(spinner, workQueue, installed, waitQueue);
      }));
      // generate built package as prebuilt one for offline mirror
      var offlineMirrorPath = this.config.getOfflineMirrorPath();
      if (this.config.packBuiltPackages && offlineMirrorPath) {
        var _loop2 = function* _loop2(_pkg) {
          if (_this2.packageCanBeInstalled(_pkg)) {
            var prebuiltPath = path.join(offlineMirrorPath, 'prebuilt');
            yield (_fs || _load_fs()).mkdirp(prebuiltPath);
            var prebuiltFilename = (0, (_packageNameUtils || _load_packageNameUtils()).getPlatformSpecificPackageFilename)(_pkg);
            prebuiltPath = path.join(prebuiltPath, prebuiltFilename + '.tgz');
            var ref = _pkg._reference;
            invariant(ref, 'expected reference');
            var builtPackagePaths = ref.locations;

            yield (_promise || _load_promise()).default.all(builtPackagePaths.map(function () {
              var _ref22 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (builtPackagePath) {
                // don't use pack command, we want to avoid the file filters logic
                var stream = yield (0, (_pack || _load_pack()).packWithIgnoreAndHeaders)(builtPackagePath);

                var hash = yield new (_promise || _load_promise()).default(function (resolve, reject) {
                  var validateStream = new (_crypto || _load_crypto()).HashStream();
                  stream.pipe(validateStream).pipe(fs.createWriteStream(prebuiltPath)).on('error', reject).on('close', function () {
                    return resolve(validateStream.getHash());
                  });
                });
                _pkg.prebuiltVariants = _pkg.prebuiltVariants || {};
                _pkg.prebuiltVariants[prebuiltFilename] = hash;
              });

              return function (_x18) {
                return _ref22.apply(this, arguments);
              };
            }()));
          }
        };

        for (var _iterator10 = pkgs, _isArray10 = Array.isArray(_iterator10), _i10 = 0, _iterator10 = _isArray10 ? _iterator10 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator10);;) {
          var _ref21;

          if (_isArray10) {
            if (_i10 >= _iterator10.length) break;
            _ref21 = _iterator10[_i10++];
          } else {
            _i10 = _iterator10.next();
            if (_i10.done) break;
            _ref21 = _i10.value;
          }

          var _pkg = _ref21;
          yield* _loop2(_pkg);
        }
      } else {
        var _loop3 = function* _loop3(_pkg2) {
          if (_this2.packageCanBeInstalled(_pkg2)) {
            var ref = _pkg2._reference;
            invariant(ref, 'expected reference');
            var beforeFiles = ref.locations.map(function (loc) {
              return beforeFilesMap.get(loc);
            });
            yield (_promise || _load_promise()).default.all(beforeFiles.map(function () {
              var _ref24 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (b, index) {
                invariant(b, 'files before installation should always be recorded');
                yield _this2.saveBuildArtifacts(ref.locations[index], _pkg2, b, set.spinners[0]);
              });

              return function (_x19, _x20) {
                return _ref24.apply(this, arguments);
              };
            }()));
          }
        };

        // cache all build artifacts
        for (var _iterator11 = pkgs, _isArray11 = Array.isArray(_iterator11), _i11 = 0, _iterator11 = _isArray11 ? _iterator11 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator11);;) {
          var _ref23;

          if (_isArray11) {
            if (_i11 >= _iterator11.length) break;
            _ref23 = _iterator11[_i11++];
          } else {
            _i11 = _iterator11.next();
            if (_i11.done) break;
            _ref23 = _i11.value;
          }

          var _pkg2 = _ref23;
          yield* _loop3(_pkg2);
        }
      }

      set.end();
    });

    function init(_x17) {
      return _ref19.apply(this, arguments);
    }

    return init;
  }();

  return PackageInstallScripts;
}();

exports.default = PackageInstallScripts;

/***/ 
