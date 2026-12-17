// yarn@1.22.22 lib/cli.js - webpack module 198

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.linkBin = undefined;

var _from;

function _load_from() {
  return _from = _interopRequireDefault(require("./53.js"));
}

var _set;

function _load_set() {
  return _set = _interopRequireDefault(require("./16.js"));
}

var _map;

function _load_map() {
  return _map = _interopRequireDefault(require("./42.js"));
}

var _promise;

function _load_promise() {
  return _promise = _interopRequireDefault(require("./7.js"));
}

var _keys;

function _load_keys() {
  return _keys = _interopRequireDefault(require("./14.js"));
}

var _getIterator2;

function _load_getIterator() {
  return _getIterator2 = _interopRequireDefault(require("./4.js"));
}

var _classCallCheck2;

function _load_classCallCheck() {
  return _classCallCheck2 = _interopRequireDefault(require("./3.js"));
}

var _asyncToGenerator2;

function _load_asyncToGenerator() {
  return _asyncToGenerator2 = _interopRequireDefault(require("./2.js"));
}

var linkBin = exports.linkBin = function () {
  var _ref = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (src, dest) {
    if (process.platform === 'win32') {
      var unlockMutex = yield (0, (_mutex || _load_mutex()).default)(src);
      try {
        yield cmdShim(src, dest, { createPwshFile: false });
      } finally {
        unlockMutex();
      }
    } else {
      yield (_fs || _load_fs()).mkdirp(path.dirname(dest));
      yield (_fs || _load_fs()).symlink(src, dest);
      yield (_fs || _load_fs()).chmod(dest, '755');
    }
  });

  return function linkBin(_x, _x2) {
    return _ref.apply(this, arguments);
  };
}();

var _packageHoister;

function _load_packageHoister() {
  return _packageHoister = _interopRequireDefault(require("./512.js"));
}

var _constants;

function _load_constants() {
  return _constants = _interopRequireWildcard(require("./13.js"));
}

var _promise2;

function _load_promise2() {
  return _promise2 = _interopRequireWildcard(require("./86.js"));
}

var _normalizePattern2;

function _load_normalizePattern() {
  return _normalizePattern2 = require("./52.js");
}

var _misc;

function _load_misc() {
  return _misc = require("./28.js");
}

var _fs;

function _load_fs() {
  return _fs = _interopRequireWildcard(require("./8.js"));
}

var _mutex;

function _load_mutex() {
  return _mutex = _interopRequireDefault(require("./312.js"));
}

var _semver;

function _load_semver() {
  return _semver = require("./160.js");
}

var _workspaceLayout;

function _load_workspaceLayout() {
  return _workspaceLayout = _interopRequireDefault(require("./87.js"));
}

function _interopRequireWildcard(obj) { if (obj && obj.__esModule) { return obj; } else { var newObj = {}; if (obj != null) { for (var key in obj) { if (Object.prototype.hasOwnProperty.call(obj, key)) newObj[key] = obj[key]; } } newObj.default = obj; return newObj; } }

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var invariant = require("./15.js");

var cmdShim = require("./190.js");
var path = require("path");
var semver = require("./27.js");
// Concurrency for creating bin links disabled because of the issue #1961
var linkBinConcurrency = 1;

var PackageLinker = function () {
  function PackageLinker(config, resolver) {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, PackageLinker);

    this.resolver = resolver;
    this.reporter = config.reporter;
    this.config = config;
    this.artifacts = {};
    this.topLevelBinLinking = true;
    this.unplugged = [];
  }

  PackageLinker.prototype.setArtifacts = function setArtifacts(artifacts) {
    this.artifacts = artifacts;
  };

  PackageLinker.prototype.setTopLevelBinLinking = function setTopLevelBinLinking(topLevelBinLinking) {
    this.topLevelBinLinking = topLevelBinLinking;
  };

  PackageLinker.prototype.linkSelfDependencies = function () {
    var _ref2 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (pkg, pkgLoc, targetBinLoc) {
      var override = arguments.length > 3 && arguments[3] !== undefined ? arguments[3] : false;

      targetBinLoc = path.join(targetBinLoc, '.bin');
      yield (_fs || _load_fs()).mkdirp(targetBinLoc);
      targetBinLoc = yield (_fs || _load_fs()).realpath(targetBinLoc);
      pkgLoc = yield (_fs || _load_fs()).realpath(pkgLoc);
      for (var _iterator = (0, (_misc || _load_misc()).entries)(pkg.bin), _isArray = Array.isArray(_iterator), _i = 0, _iterator = _isArray ? _iterator : (0, (_getIterator2 || _load_getIterator()).default)(_iterator);;) {
        var _ref4;

        if (_isArray) {
          if (_i >= _iterator.length) break;
          _ref4 = _iterator[_i++];
        } else {
          _i = _iterator.next();
          if (_i.done) break;
          _ref4 = _i.value;
        }

        var _ref3 = _ref4;
        var scriptName = _ref3[0];
        var scriptCmd = _ref3[1];

        var dest = path.join(targetBinLoc, scriptName);
        var src = path.join(pkgLoc, scriptCmd);
        if (!(yield (_fs || _load_fs()).exists(src))) {
          if (!override) {
            // TODO maybe throw an error
            continue;
          }
        }
        yield linkBin(src, dest);
      }
    });

    function linkSelfDependencies(_x3, _x4, _x5) {
      return _ref2.apply(this, arguments);
    }

    return linkSelfDependencies;
  }();

  PackageLinker.prototype.linkBinDependencies = function () {
    var _ref5 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (pkg, dir) {
      var _this = this;

      var deps = [];

      var ref = pkg._reference;
      invariant(ref, 'Package reference is missing');

      var remote = pkg._remote;
      invariant(remote, 'Package remote is missing');

      // link up `bin scripts` in `dependencies`
      for (var _iterator2 = ref.dependencies, _isArray2 = Array.isArray(_iterator2), _i2 = 0, _iterator2 = _isArray2 ? _iterator2 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator2);;) {
        var _ref6;

        if (_isArray2) {
          if (_i2 >= _iterator2.length) break;
          _ref6 = _iterator2[_i2++];
        } else {
          _i2 = _iterator2.next();
          if (_i2.done) break;
          _ref6 = _i2.value;
        }

        var pattern = _ref6;

        var _dep = this.resolver.getStrictResolvedPattern(pattern);
        if (
        // Missing locations means not installed inside node_modules
        _dep._reference && _dep._reference.locations.length && _dep.bin && (0, (_keys || _load_keys()).default)(_dep.bin).length) {
          var _loc2 = yield this.findNearestInstalledVersionOfPackage(_dep, dir);
          deps.push({ dep: _dep, loc: _loc2 });
        }
      }

      // link up the `bin` scripts in bundled dependencies
      if (pkg.bundleDependencies) {
        var _loop = function* _loop(depName) {
          var locs = ref.locations.map(function (loc) {
            return path.join(loc, _this.config.getFolder(pkg), depName);
          });
          try {
            var _dep2 = yield _this.config.readManifest(locs[0], remote.registry); //all of them should be the same

            if (_dep2.bin && (0, (_keys || _load_keys()).default)(_dep2.bin).length) {
              deps.push.apply(deps, locs.map(function (loc) {
                return { dep: _dep2, loc };
              }));
            }
          } catch (ex) {
            if (ex.code !== 'ENOENT') {
              throw ex;
            }
            // intentionally ignoring ENOENT error.
            // bundledDependency either does not exist or does not contain a package.json
          }
        };

        for (var _iterator3 = pkg.bundleDependencies, _isArray3 = Array.isArray(_iterator3), _i3 = 0, _iterator3 = _isArray3 ? _iterator3 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator3);;) {
          var _ref7;

          if (_isArray3) {
            if (_i3 >= _iterator3.length) break;
            _ref7 = _iterator3[_i3++];
          } else {
            _i3 = _iterator3.next();
            if (_i3.done) break;
            _ref7 = _i3.value;
          }

          var depName = _ref7;
          yield* _loop(depName);
        }
      }

      // no deps to link
      if (!deps.length) {
        return;
      }

      // write the executables
      for (var _iterator4 = deps, _isArray4 = Array.isArray(_iterator4), _i4 = 0, _iterator4 = _isArray4 ? _iterator4 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator4);;) {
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
        var _dep3 = _ref8.dep,
            _loc = _ref8.loc;

        if (_dep3._reference && _dep3._reference.locations.length) {
          invariant(!_dep3._reference.isPlugnplay, "Plug'n'play packages should not be referenced here");
          yield this.linkSelfDependencies(_dep3, _loc, dir);
        }
      }
    });

    function linkBinDependencies(_x7, _x8) {
      return _ref5.apply(this, arguments);
    }

    return linkBinDependencies;
  }();

  //find the installation location of ref that would be used in binLoc based on node module resolution


  PackageLinker.prototype.findNearestInstalledVersionOfPackage = function () {
    var _ref10 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (pkg, binLoc) {
      var ref = pkg._reference;
      invariant(ref, 'expected pkg reference for ' + pkg.name);
      var moduleFolder = this.config.getFolder(pkg);
      yield (_fs || _load_fs()).mkdirp(binLoc);
      var realBinLoc = yield (_fs || _load_fs()).realpath(binLoc);

      var allLocations = [].concat(ref.locations);
      var realLocations = yield (_promise || _load_promise()).default.all(ref.locations.map(function (loc) {
        return (_fs || _load_fs()).realpath(loc);
      }));
      realLocations.forEach(function (loc) {
        return allLocations.indexOf(loc) !== -1 || allLocations.push(loc);
      });

      var locationBinLocPairs = allLocations.map(function (loc) {
        return [loc, binLoc];
      });
      if (binLoc !== realBinLoc) {
        locationBinLocPairs.push.apply(locationBinLocPairs, allLocations.map(function (loc) {
          return [loc, realBinLoc];
        }));
      }

      var distancePairs = locationBinLocPairs.map(function (_ref11) {
        var loc = _ref11[0],
            curBinLoc = _ref11[1];

        var distance = 0;
        var curLoc = curBinLoc;
        var notFound = false;

        while (path.join(curLoc, ref.name) !== loc && path.join(curLoc, moduleFolder, ref.name) !== loc) {
          var next = path.dirname(curLoc);
          if (curLoc === next) {
            notFound = true;
            break;
          }

          distance++;
          curLoc = next;
        }
        return notFound ? null : [loc, distance];
      });

      //remove items where path was not found
      var filteredDistancePairs = distancePairs.filter(function (d) {
        return d;
      });
      filteredDistancePairs;

      invariant(filteredDistancePairs.length > 0, `could not find a copy of ${pkg.name} to link in ${binLoc}`);

      //get smallest distance from package location
      var minItem = filteredDistancePairs.reduce(function (min, cur) {
        return cur[1] < min[1] ? cur : min;
      });

      invariant(minItem[1] >= 0, 'could not find a target for bin dir of ' + minItem.toString());
      return minItem[0];
    });

    function findNearestInstalledVersionOfPackage(_x9, _x10) {
      return _ref10.apply(this, arguments);
    }

    return findNearestInstalledVersionOfPackage;
  }();

  PackageLinker.prototype.getFlatHoistedTree = function getFlatHoistedTree(patterns, workspaceLayout) {
    var _ref12 = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : {},
        ignoreOptional = _ref12.ignoreOptional;

    var hoister = new (_packageHoister || _load_packageHoister()).default(this.config, this.resolver, { ignoreOptional, workspaceLayout });
    hoister.seed(patterns);
    if (this.config.focus) {
      hoister.markShallowWorkspaceEntries();
    }
    return hoister.init();
  };

  PackageLinker.prototype.copyModules = function () {
    var _ref13 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (patterns, workspaceLayout) {
      var _this2 = this;

      var _ref14 = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : {},
          linkDuplicates = _ref14.linkDuplicates,
          ignoreOptional = _ref14.ignoreOptional;

      var flatTree = this.getFlatHoistedTree(patterns, workspaceLayout, { ignoreOptional });
      // sorted tree makes file creation and copying not to interfere with each other
      flatTree = flatTree.sort(function (dep1, dep2) {
        return dep1[0].localeCompare(dep2[0]);
      });

      // list of artifacts in modules to remove from extraneous removal
      var artifactFiles = [];

      var copyQueue = new (_map || _load_map()).default();
      var hardlinkQueue = new (_map || _load_map()).default();
      var hardlinksEnabled = linkDuplicates && (yield (_fs || _load_fs()).hardlinksWork(this.config.cwd));

      var copiedSrcs = new (_map || _load_map()).default();
      var symlinkPaths = new (_map || _load_map()).default();

      var _loop2 = function* _loop2(folder, pkg, isShallow, _loc3) {
        var remote = pkg._remote || { type: '' };
        var ref = pkg._reference;
        var dest = folder;
        invariant(ref, 'expected package reference');

        var src = _loc3;
        var type = '';
        if (remote.type === 'link') {
          // replace package source from incorrect cache location (workspaces and link: are not cached)
          // with a symlink source
          src = remote.reference;
          type = 'symlink';
        } else if (workspaceLayout && remote.type === 'workspace' && !isShallow) {
          src = remote.reference;
          type = 'symlink';
          // to get real path for non hoisted dependencies
          symlinkPaths.set(dest, src);
        } else {
          // backwards compatibility: get build artifacts from metadata
          // does not apply to symlinked dependencies
          var metadata = yield _this2.config.readPackageMetadata(src);
          for (var _iterator15 = metadata.artifacts, _isArray15 = Array.isArray(_iterator15), _i15 = 0, _iterator15 = _isArray15 ? _iterator15 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator15);;) {
            var _ref32;

            if (_isArray15) {
              if (_i15 >= _iterator15.length) break;
              _ref32 = _iterator15[_i15++];
            } else {
              _i15 = _iterator15.next();
              if (_i15.done) break;
              _ref32 = _i15.value;
            }

            var file = _ref32;

            artifactFiles.push(path.join(dest, file));
          }
        }

        for (var _iterator16 = symlinkPaths.entries(), _isArray16 = Array.isArray(_iterator16), _i16 = 0, _iterator16 = _isArray16 ? _iterator16 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator16);;) {
          var _ref34;

          if (_isArray16) {
            if (_i16 >= _iterator16.length) break;
            _ref34 = _iterator16[_i16++];
          } else {
            _i16 = _iterator16.next();
            if (_i16.done) break;
            _ref34 = _i16.value;
          }

          var _ref33 = _ref34;
          var symlink = _ref33[0];
          var realpath = _ref33[1];

          if (dest.indexOf(symlink + path.sep) === 0) {
            // after hoisting we end up with this structure
            // root/node_modules/workspace-package(symlink)/node_modules/package-a
            // fs.copy operations can't copy files through a symlink, so all the paths under workspace-package
            // need to be replaced with a real path, except for the symlink root/node_modules/workspace-package
            dest = dest.replace(symlink, realpath);
          }
        }

        if (_this2.config.plugnplayEnabled) {
          ref.isPlugnplay = true;
          if (yield _this2._isUnplugged(pkg, ref)) {
            dest = _this2.config.generatePackageUnpluggedPath(ref);

            // We don't skip the copy if the unplugged package isn't materialized yet
            if (yield (_fs || _load_fs()).exists(dest)) {
              ref.addLocation(dest);
              return 'continue';
            }
          } else {
            ref.addLocation(src);
            return 'continue';
          }
        }

        ref.addLocation(dest);

        var integrityArtifacts = _this2.artifacts[`${pkg.name}@${pkg.version}`];
        if (integrityArtifacts) {
          for (var _iterator17 = integrityArtifacts, _isArray17 = Array.isArray(_iterator17), _i17 = 0, _iterator17 = _isArray17 ? _iterator17 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator17);;) {
            var _ref35;

            if (_isArray17) {
              if (_i17 >= _iterator17.length) break;
              _ref35 = _iterator17[_i17++];
            } else {
              _i17 = _iterator17.next();
              if (_i17.done) break;
              _ref35 = _i17.value;
            }

            var _file = _ref35;

            artifactFiles.push(path.join(dest, _file));
          }
        }

        var copiedDest = copiedSrcs.get(src);
        if (!copiedDest) {
          // no point to hardlink to a symlink
          if (hardlinksEnabled && type !== 'symlink') {
            copiedSrcs.set(src, dest);
          }
          copyQueue.set(dest, {
            src,
            dest,
            type,
            onFresh() {
              if (ref) {
                ref.setFresh(true);
              }
            }
          });
        } else {
          hardlinkQueue.set(dest, {
            src: copiedDest,
            dest,
            onFresh() {
              if (ref) {
                ref.setFresh(true);
              }
            }
          });
        }
      };

      for (var _iterator5 = flatTree, _isArray5 = Array.isArray(_iterator5), _i5 = 0, _iterator5 = _isArray5 ? _iterator5 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator5);;) {
        var _ref16;

        if (_isArray5) {
          if (_i5 >= _iterator5.length) break;
          _ref16 = _iterator5[_i5++];
        } else {
          _i5 = _iterator5.next();
          if (_i5.done) break;
          _ref16 = _i5.value;
        }

        var _ref15 = _ref16;
        var folder = _ref15[0];
        var _ref15$ = _ref15[1];
        var pkg = _ref15$.pkg;
        var _loc3 = _ref15$.loc;
        var isShallow = _ref15$.isShallow;

        var _ret2 = yield* _loop2(folder, pkg, isShallow, _loc3);

        if (_ret2 === 'continue') continue;
      }

      var possibleExtraneous = new (_set || _load_set()).default();
      var scopedPaths = new (_set || _load_set()).default();

      var findExtraneousFiles = function () {
        var _ref17 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (basePath) {
          for (var _iterator6 = _this2.config.registryFolders, _isArray6 = Array.isArray(_iterator6), _i6 = 0, _iterator6 = _isArray6 ? _iterator6 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator6);;) {
            var _ref18;

            if (_isArray6) {
              if (_i6 >= _iterator6.length) break;
              _ref18 = _iterator6[_i6++];
            } else {
              _i6 = _iterator6.next();
              if (_i6.done) break;
              _ref18 = _i6.value;
            }

            var folder = _ref18;

            var _loc4 = path.resolve(basePath, folder);

            if (yield (_fs || _load_fs()).exists(_loc4)) {
              var files = yield (_fs || _load_fs()).readdir(_loc4);

              for (var _iterator7 = files, _isArray7 = Array.isArray(_iterator7), _i7 = 0, _iterator7 = _isArray7 ? _iterator7 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator7);;) {
                var _ref19;

                if (_isArray7) {
                  if (_i7 >= _iterator7.length) break;
                  _ref19 = _iterator7[_i7++];
                } else {
                  _i7 = _iterator7.next();
                  if (_i7.done) break;
                  _ref19 = _i7.value;
                }

                var file = _ref19;

                var filepath = path.join(_loc4, file);

                // it's a scope, not a package
                if (file[0] === '@') {
                  scopedPaths.add(filepath);

                  for (var _iterator8 = yield (_fs || _load_fs()).readdir(filepath), _isArray8 = Array.isArray(_iterator8), _i8 = 0, _iterator8 = _isArray8 ? _iterator8 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator8);;) {
                    var _ref20;

                    if (_isArray8) {
                      if (_i8 >= _iterator8.length) break;
                      _ref20 = _iterator8[_i8++];
                    } else {
                      _i8 = _iterator8.next();
                      if (_i8.done) break;
                      _ref20 = _i8.value;
                    }

                    var subfile = _ref20;

                    possibleExtraneous.add(path.join(filepath, subfile));
                  }
                } else if (file[0] === '.' && file !== '.bin') {
                  if (!(yield (_fs || _load_fs()).lstat(filepath)).isDirectory()) {
                    possibleExtraneous.add(filepath);
                  }
                } else {
                  possibleExtraneous.add(filepath);
                }
              }
            }
          }
        });

        return function findExtraneousFiles(_x15) {
          return _ref17.apply(this, arguments);
        };
      }();

      yield findExtraneousFiles(this.config.lockfileFolder);
      if (workspaceLayout) {
        for (var _iterator9 = (0, (_keys || _load_keys()).default)(workspaceLayout.workspaces), _isArray9 = Array.isArray(_iterator9), _i9 = 0, _iterator9 = _isArray9 ? _iterator9 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator9);;) {
          var _ref21;

          if (_isArray9) {
            if (_i9 >= _iterator9.length) break;
            _ref21 = _iterator9[_i9++];
          } else {
            _i9 = _iterator9.next();
            if (_i9.done) break;
            _ref21 = _i9.value;
          }

          var workspaceName = _ref21;

          yield findExtraneousFiles(workspaceLayout.workspaces[workspaceName].loc);
        }
      }

      // If an Extraneous is an entry created via "yarn link", we prevent it from being overwritten.
      // Unfortunately, the only way we can know if they have been created this way is to check if they
      // are symlinks - problem is that it then conflicts with the newly introduced "link:" protocol,
      // which also creates symlinks :( a somewhat weak fix is to check if the symlink target is registered
      // inside the linkFolder, in which case we assume it has been created via "yarn link". Otherwise, we
      // assume it's a link:-managed dependency, and overwrite it as usual.
      var linkTargets = new (_map || _load_map()).default();

      var linkedModules = void 0;
      try {
        linkedModules = yield (_fs || _load_fs()).readdir(this.config.linkFolder);
      } catch (err) {
        if (err.code === 'ENOENT') {
          linkedModules = [];
        } else {
          throw err;
        }
      }

      // TODO: Consolidate this logic with `this.config.linkedModules` logic
      for (var _iterator10 = linkedModules, _isArray10 = Array.isArray(_iterator10), _i10 = 0, _iterator10 = _isArray10 ? _iterator10 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator10);;) {
        var _ref22;

        if (_isArray10) {
          if (_i10 >= _iterator10.length) break;
          _ref22 = _iterator10[_i10++];
        } else {
          _i10 = _iterator10.next();
          if (_i10.done) break;
          _ref22 = _i10.value;
        }

        var entry = _ref22;

        var entryPath = path.join(this.config.linkFolder, entry);
        var stat = yield (_fs || _load_fs()).lstat(entryPath);

        if (stat.isSymbolicLink()) {
          try {
            var entryTarget = yield (_fs || _load_fs()).realpath(entryPath);
            linkTargets.set(entry, entryTarget);
          } catch (err) {
            this.reporter.warn(this.reporter.lang('linkTargetMissing', entry));
            yield (_fs || _load_fs()).unlink(entryPath);
          }
        } else if (stat.isDirectory() && entry[0] === '@') {
          // if the entry is directory beginning with '@', then we're dealing with a package scope, which
          // means we must iterate inside to retrieve the package names it contains
          var scopeName = entry;

          for (var _iterator18 = yield (_fs || _load_fs()).readdir(entryPath), _isArray18 = Array.isArray(_iterator18), _i18 = 0, _iterator18 = _isArray18 ? _iterator18 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator18);;) {
            var _ref36;

            if (_isArray18) {
              if (_i18 >= _iterator18.length) break;
              _ref36 = _iterator18[_i18++];
            } else {
              _i18 = _iterator18.next();
              if (_i18.done) break;
              _ref36 = _i18.value;
            }

            var entry2 = _ref36;

            var entryPath2 = path.join(entryPath, entry2);
            var stat2 = yield (_fs || _load_fs()).lstat(entryPath2);

            if (stat2.isSymbolicLink()) {
              var packageName = `${scopeName}/${entry2}`;
              try {
                var _entryTarget = yield (_fs || _load_fs()).realpath(entryPath2);
                linkTargets.set(packageName, _entryTarget);
              } catch (err) {
                this.reporter.warn(this.reporter.lang('linkTargetMissing', packageName));
                yield (_fs || _load_fs()).unlink(entryPath2);
              }
            }
          }
        }
      }

      for (var _iterator11 = possibleExtraneous, _isArray11 = Array.isArray(_iterator11), _i11 = 0, _iterator11 = _isArray11 ? _iterator11 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator11);;) {
        var _ref23;

        if (_isArray11) {
          if (_i11 >= _iterator11.length) break;
          _ref23 = _iterator11[_i11++];
        } else {
          _i11 = _iterator11.next();
          if (_i11.done) break;
          _ref23 = _i11.value;
        }

        var _loc5 = _ref23;

        var packageName = path.basename(_loc5);
        var scopeName = path.basename(path.dirname(_loc5));

        if (scopeName[0] === `@`) {
          packageName = `${scopeName}/${packageName}`;
        }

        if ((yield (_fs || _load_fs()).lstat(_loc5)).isSymbolicLink() && linkTargets.has(packageName) && linkTargets.get(packageName) === (yield (_fs || _load_fs()).realpath(_loc5))) {
          possibleExtraneous.delete(_loc5);
          copyQueue.delete(_loc5);
        }
      }

      //
      var tick = void 0;
      yield (_fs || _load_fs()).copyBulk((0, (_from || _load_from()).default)(copyQueue.values()), this.reporter, {
        possibleExtraneous,
        artifactFiles,

        ignoreBasenames: [(_constants || _load_constants()).METADATA_FILENAME, (_constants || _load_constants()).TARBALL_FILENAME, '.bin'],

        onStart: function onStart(num) {
          tick = _this2.reporter.progress(num);
        },

        onProgress(src) {
          if (tick) {
            tick();
          }
        }
      });

      yield (_fs || _load_fs()).hardlinkBulk((0, (_from || _load_from()).default)(hardlinkQueue.values()), this.reporter, {
        possibleExtraneous,
        artifactFiles,

        onStart: function onStart(num) {
          tick = _this2.reporter.progress(num);
        },

        onProgress(src) {
          if (tick) {
            tick();
          }
        }
      });

      // remove all extraneous files that weren't in the tree
      for (var _iterator12 = possibleExtraneous, _isArray12 = Array.isArray(_iterator12), _i12 = 0, _iterator12 = _isArray12 ? _iterator12 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator12);;) {
        var _ref24;

        if (_isArray12) {
          if (_i12 >= _iterator12.length) break;
          _ref24 = _iterator12[_i12++];
        } else {
          _i12 = _iterator12.next();
          if (_i12.done) break;
          _ref24 = _i12.value;
        }

        var _loc6 = _ref24;

        this.reporter.verbose(this.reporter.lang('verboseFileRemoveExtraneous', _loc6));
        yield (_fs || _load_fs()).unlink(_loc6);
      }

      // remove any empty scoped directories
      for (var _iterator13 = scopedPaths, _isArray13 = Array.isArray(_iterator13), _i13 = 0, _iterator13 = _isArray13 ? _iterator13 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator13);;) {
        var _ref25;

        if (_isArray13) {
          if (_i13 >= _iterator13.length) break;
          _ref25 = _iterator13[_i13++];
        } else {
          _i13 = _iterator13.next();
          if (_i13.done) break;
          _ref25 = _i13.value;
        }

        var scopedPath = _ref25;

        var files = yield (_fs || _load_fs()).readdir(scopedPath);
        if (files.length === 0) {
          yield (_fs || _load_fs()).unlink(scopedPath);
        }
      }

      // create binary links
      if (this.config.getOption('bin-links') && this.config.binLinks !== false) {
        var topLevelDependencies = this.determineTopLevelBinLinkOrder(flatTree);
        var tickBin = this.reporter.progress(flatTree.length + topLevelDependencies.length);

        // create links in transient dependencies
        yield (_promise2 || _load_promise2()).queue(flatTree, function () {
          var _ref26 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (_ref27) {
            var dest = _ref27[0],
                _ref27$ = _ref27[1],
                pkg = _ref27$.pkg,
                isNohoist = _ref27$.isNohoist,
                parts = _ref27$.parts;

            if (pkg._reference && pkg._reference.locations.length && !pkg._reference.isPlugnplay) {
              var binLoc = path.join(dest, _this2.config.getFolder(pkg));
              yield _this2.linkBinDependencies(pkg, binLoc);
              if (isNohoist) {
                // if nohoist, we need to override the binLink to point to the local destination
                var parentBinLoc = _this2.getParentBinLoc(parts, flatTree);
                yield _this2.linkSelfDependencies(pkg, dest, parentBinLoc, true);
              }
              tickBin();
            }
            tickBin();
          });

          return function (_x16) {
            return _ref26.apply(this, arguments);
          };
        }(), linkBinConcurrency);

        // create links at top level for all dependencies.
        yield (_promise2 || _load_promise2()).queue(topLevelDependencies, function () {
          var _ref28 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (_ref29) {
            var dest = _ref29[0],
                pkg = _ref29[1].pkg;

            if (pkg._reference && pkg._reference.locations.length && !pkg._reference.isPlugnplay && pkg.bin && (0, (_keys || _load_keys()).default)(pkg.bin).length) {
              var binLoc = void 0;
              if (_this2.config.modulesFolder) {
                binLoc = path.join(_this2.config.modulesFolder);
              } else {
                binLoc = path.join(_this2.config.lockfileFolder, _this2.config.getFolder(pkg));
              }
              yield _this2.linkSelfDependencies(pkg, dest, binLoc);
            }
            tickBin();
          });

          return function (_x17) {
            return _ref28.apply(this, arguments);
          };
        }(), linkBinConcurrency);
      }

      for (var _iterator14 = flatTree, _isArray14 = Array.isArray(_iterator14), _i14 = 0, _iterator14 = _isArray14 ? _iterator14 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator14);;) {
        var _ref31;

        if (_isArray14) {
          if (_i14 >= _iterator14.length) break;
          _ref31 = _iterator14[_i14++];
        } else {
          _i14 = _iterator14.next();
          if (_i14.done) break;
          _ref31 = _i14.value;
        }

        var _ref30 = _ref31;
        var pkg = _ref30[1].pkg;

        yield this._warnForMissingBundledDependencies(pkg);
      }
    });

    function copyModules(_x12, _x13) {
      return _ref13.apply(this, arguments);
    }

    return copyModules;
  }();

  PackageLinker.prototype._buildTreeHash = function _buildTreeHash(flatTree) {
    var hash = new (_map || _load_map()).default();
    for (var _iterator19 = flatTree, _isArray19 = Array.isArray(_iterator19), _i19 = 0, _iterator19 = _isArray19 ? _iterator19 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator19);;) {
      var _ref38;

      if (_isArray19) {
        if (_i19 >= _iterator19.length) break;
        _ref38 = _iterator19[_i19++];
      } else {
        _i19 = _iterator19.next();
        if (_i19.done) break;
        _ref38 = _i19.value;
      }

      var _ref37 = _ref38;
      var _dest = _ref37[0];
      var hoistManifest = _ref37[1];

      var key = hoistManifest.parts.join('#');
      hash.set(key, [_dest, hoistManifest]);
    }
    this._treeHash = hash;
    return hash;
  };

  PackageLinker.prototype.getParentBinLoc = function getParentBinLoc(parts, flatTree) {
    var hash = this._treeHash || this._buildTreeHash(flatTree);
    var parent = parts.slice(0, -1).join('#');
    var tuple = hash.get(parent);
    if (!tuple) {
      throw new Error(`failed to get parent '${parent}' binLoc`);
    }
    var dest = tuple[0],
        hoistManifest = tuple[1];

    var parentBinLoc = path.join(dest, this.config.getFolder(hoistManifest.pkg));

    return parentBinLoc;
  };

  PackageLinker.prototype.determineTopLevelBinLinkOrder = function determineTopLevelBinLinkOrder(flatTree) {
    var linksToCreate = new (_map || _load_map()).default();
    for (var _iterator20 = flatTree, _isArray20 = Array.isArray(_iterator20), _i20 = 0, _iterator20 = _isArray20 ? _iterator20 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator20);;) {
      var _ref40;

      if (_isArray20) {
        if (_i20 >= _iterator20.length) break;
        _ref40 = _iterator20[_i20++];
      } else {
        _i20 = _iterator20.next();
        if (_i20.done) break;
        _ref40 = _i20.value;
      }

      var _ref39 = _ref40;
      var _dest2 = _ref39[0];
      var hoistManifest = _ref39[1];
      var pkg = hoistManifest.pkg,
          isDirectRequire = hoistManifest.isDirectRequire,
          isNohoist = hoistManifest.isNohoist,
          isShallow = hoistManifest.isShallow;
      var name = pkg.name;

      // nohoist and shallow packages should not be linked at topLevel bin

      if (!isNohoist && !isShallow && (isDirectRequire || this.topLevelBinLinking && !linksToCreate.has(name))) {
        linksToCreate.set(name, [_dest2, hoistManifest]);
      }
    }

    // Sort the array so that direct dependencies will be linked last.
    // Bin links are overwritten if they already exist, so this will cause direct deps to take precedence.
    // If someone finds this to be incorrect later, you could also consider sorting descending by
    //   `linkToCreate.level` which is the dependency tree depth. Direct deps will have level 0 and transitive
    //   deps will have level > 0.
    var transientBins = [];
    var topLevelBins = [];
    for (var _iterator21 = (0, (_from || _load_from()).default)(linksToCreate.values()), _isArray21 = Array.isArray(_iterator21), _i21 = 0, _iterator21 = _isArray21 ? _iterator21 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator21);;) {
      var _ref41;

      if (_isArray21) {
        if (_i21 >= _iterator21.length) break;
        _ref41 = _iterator21[_i21++];
      } else {
        _i21 = _iterator21.next();
        if (_i21.done) break;
        _ref41 = _i21.value;
      }

      var linkToCreate = _ref41;

      if (linkToCreate[1].isDirectRequire) {
        topLevelBins.push(linkToCreate);
      } else {
        transientBins.push(linkToCreate);
      }
    }
    return [].concat(transientBins, topLevelBins);
  };

  PackageLinker.prototype.resolvePeerModules = function resolvePeerModules() {
    var _this3 = this;

    var _loop3 = function _loop3(pkg) {
      var peerDeps = pkg.peerDependencies;
      var peerDepsMeta = pkg.peerDependenciesMeta;

      if (!peerDeps) {
        return 'continue';
      }

      var ref = pkg._reference;
      invariant(ref, 'Package reference is missing');

      // TODO: We are taking the "shortest" ref tree but there may be multiple ref trees with the same length
      var refTree = ref.requests.map(function (req) {
        return req.parentNames;
      }).sort(function (arr1, arr2) {
        return arr1.length - arr2.length;
      })[0];

      var getLevelDistance = function getLevelDistance(pkgRef) {
        var minDistance = Infinity;
        for (var _iterator23 = pkgRef.requests, _isArray23 = Array.isArray(_iterator23), _i23 = 0, _iterator23 = _isArray23 ? _iterator23 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator23);;) {
          var _ref43;

          if (_isArray23) {
            if (_i23 >= _iterator23.length) break;
            _ref43 = _iterator23[_i23++];
          } else {
            _i23 = _iterator23.next();
            if (_i23.done) break;
            _ref43 = _i23.value;
          }

          var req = _ref43;

          var distance = refTree.length - req.parentNames.length;

          if (distance >= 0 && distance < minDistance && req.parentNames.every(function (name, idx) {
            return name === refTree[idx];
          })) {
            minDistance = distance;
          }
        }

        return minDistance;
      };

      for (var peerDepName in peerDeps) {
        var range = peerDeps[peerDepName];
        var meta = peerDepsMeta && peerDepsMeta[peerDepName];

        var isOptional = !!(meta && meta.optional);

        var peerPkgs = _this3.resolver.getAllInfoForPackageName(peerDepName);

        var peerError = 'unmetPeer';
        var resolvedLevelDistance = Infinity;
        var resolvedPeerPkg = void 0;
        for (var _iterator24 = peerPkgs, _isArray24 = Array.isArray(_iterator24), _i24 = 0, _iterator24 = _isArray24 ? _iterator24 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator24);;) {
          var _ref44;

          if (_isArray24) {
            if (_i24 >= _iterator24.length) break;
            _ref44 = _iterator24[_i24++];
          } else {
            _i24 = _iterator24.next();
            if (_i24.done) break;
            _ref44 = _i24.value;
          }

          var peerPkg = _ref44;

          var peerPkgRef = peerPkg._reference;
          if (!(peerPkgRef && peerPkgRef.patterns)) {
            continue;
          }
          var levelDistance = getLevelDistance(peerPkgRef);
          if (isFinite(levelDistance) && levelDistance < resolvedLevelDistance) {
            if (_this3._satisfiesPeerDependency(range, peerPkgRef.version)) {
              resolvedLevelDistance = levelDistance;
              resolvedPeerPkg = peerPkgRef;
            } else {
              peerError = 'incorrectPeer';
            }
          }
        }

        if (resolvedPeerPkg) {
          ref.addDependencies(resolvedPeerPkg.patterns);
          _this3.reporter.verbose(_this3.reporter.lang('selectedPeer', `${pkg.name}@${pkg.version}`, `${peerDepName}@${resolvedPeerPkg.version}`, resolvedPeerPkg.level));
        } else if (!isOptional) {
          _this3.reporter.warn(_this3.reporter.lang(peerError, `${refTree.join(' > ')} > ${pkg.name}@${pkg.version}`, `${peerDepName}@${range}`));
        }
      }
    };

    for (var _iterator22 = this.resolver.getManifests(), _isArray22 = Array.isArray(_iterator22), _i22 = 0, _iterator22 = _isArray22 ? _iterator22 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator22);;) {
      var _ref42;

      if (_isArray22) {
        if (_i22 >= _iterator22.length) break;
        _ref42 = _iterator22[_i22++];
      } else {
        _i22 = _iterator22.next();
        if (_i22.done) break;
        _ref42 = _i22.value;
      }

      var pkg = _ref42;

      var _ret3 = _loop3(pkg);

      if (_ret3 === 'continue') continue;
    }
  };

  PackageLinker.prototype._satisfiesPeerDependency = function _satisfiesPeerDependency(range, version) {
    return range === '*' || (0, (_semver || _load_semver()).satisfiesWithPrereleases)(version, range, this.config.looseSemver);
  };

  PackageLinker.prototype._warnForMissingBundledDependencies = function () {
    var _ref45 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (pkg) {
      var _this4 = this;

      var ref = pkg._reference;
      invariant(ref, 'missing package ref ' + pkg.name);

      if (pkg.bundleDependencies) {
        var _loop4 = function* _loop4(depName) {
          var locs = ref.locations.map(function (loc) {
            return path.join(loc, _this4.config.getFolder(pkg), depName);
          });
          var locsExist = yield (_promise || _load_promise()).default.all(locs.map(function (loc) {
            return (_fs || _load_fs()).exists(loc);
          }));
          if (locsExist.some(function (e) {
            return !e;
          })) {
            //if any of the locs do not exist
            var pkgHuman = `${pkg.name}@${pkg.version}`;
            _this4.reporter.warn(_this4.reporter.lang('missingBundledDependency', pkgHuman, depName));
          }
        };

        for (var _iterator25 = pkg.bundleDependencies, _isArray25 = Array.isArray(_iterator25), _i25 = 0, _iterator25 = _isArray25 ? _iterator25 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator25);;) {
          var _ref46;

          if (_isArray25) {
            if (_i25 >= _iterator25.length) break;
            _ref46 = _iterator25[_i25++];
          } else {
            _i25 = _iterator25.next();
            if (_i25.done) break;
            _ref46 = _i25.value;
          }

          var depName = _ref46;
          yield* _loop4(depName);
        }
      }
    });

    function _warnForMissingBundledDependencies(_x18) {
      return _ref45.apply(this, arguments);
    }

    return _warnForMissingBundledDependencies;
  }();

  PackageLinker.prototype._isUnplugged = function () {
    var _ref47 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (pkg, ref) {
      // If an unplugged folder exists for the specified package, we simply use it
      if (yield (_fs || _load_fs()).exists(this.config.generatePackageUnpluggedPath(ref))) {
        return true;
      }

      // If the package has a postinstall script, we also unplug it (otherwise they would run into the cache)
      if (!this.config.ignoreScripts && pkg.scripts && (pkg.scripts.preinstall || pkg.scripts.install || pkg.scripts.postinstall)) {
        return true;
      }

      // Check whether the user explicitly requested for the package to be unplugged
      return this.unplugged.some(function (patternToUnplug) {
        var _normalizePattern = (0, (_normalizePattern2 || _load_normalizePattern()).normalizePattern)(patternToUnplug),
            name = _normalizePattern.name,
            range = _normalizePattern.range,
            hasVersion = _normalizePattern.hasVersion;

        var satisfiesSemver = hasVersion ? semver.satisfies(ref.version, range) : true;
        return name === ref.name && satisfiesSemver;
      });
    });

    function _isUnplugged(_x19, _x20) {
      return _ref47.apply(this, arguments);
    }

    return _isUnplugged;
  }();

  PackageLinker.prototype.init = function () {
    var _ref48 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (patterns, workspaceLayout) {
      var _ref49 = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : {},
          linkDuplicates = _ref49.linkDuplicates,
          ignoreOptional = _ref49.ignoreOptional;

      this.resolvePeerModules();
      yield this.copyModules(patterns, workspaceLayout, { linkDuplicates, ignoreOptional });

      if (!this.config.plugnplayEnabled) {
        yield (_fs || _load_fs()).unlink(`${this.config.lockfileFolder}/${(_constants || _load_constants()).PNP_FILENAME}`);
      }
    });

    function init(_x21, _x22) {
      return _ref48.apply(this, arguments);
    }

    return init;
  }();

  return PackageLinker;
}();

exports.default = PackageLinker;

/***/ 
