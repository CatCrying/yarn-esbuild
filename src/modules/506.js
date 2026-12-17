// yarn@1.22.22 lib/cli.js - webpack module 506

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});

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

var _errors;

function _load_errors() {
  return _errors = require("./6.js");
}

var _baseFetcher;

function _load_baseFetcher() {
  return _baseFetcher = _interopRequireDefault(require("./156.js"));
}

var _git;

function _load_git() {
  return _git = _interopRequireDefault(require("./205.js"));
}

var _fs;

function _load_fs() {
  return _fs = _interopRequireWildcard(require("./8.js"));
}

var _constants;

function _load_constants() {
  return _constants = _interopRequireWildcard(require("./13.js"));
}

var _crypto;

function _load_crypto() {
  return _crypto = _interopRequireWildcard(require("./158.js"));
}

var _install;

function _load_install() {
  return _install = require("./41.js");
}

var _lockfile;

function _load_lockfile() {
  return _lockfile = _interopRequireDefault(require("./25.js"));
}

var _config;

function _load_config() {
  return _config = _interopRequireDefault(require("./150.js"));
}

var _pack;

function _load_pack() {
  return _pack = require("./155.js");
}

function _interopRequireWildcard(obj) { if (obj && obj.__esModule) { return obj; } else { var newObj = {}; if (obj != null) { for (var key in obj) { if (Object.prototype.hasOwnProperty.call(obj, key)) newObj[key] = obj[key]; } } newObj.default = obj; return newObj; } }

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var tarFs = require("./184.js");
var url = require("../../shims/url.js");
var path = require("path");
var fs = require("fs");

var invariant = require("./15.js");

var PACKED_FLAG = '1';

var GitFetcher = function (_BaseFetcher) {
  (0, (_inherits2 || _load_inherits()).default)(GitFetcher, _BaseFetcher);

  function GitFetcher() {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, GitFetcher);
    return (0, (_possibleConstructorReturn2 || _load_possibleConstructorReturn()).default)(this, _BaseFetcher.apply(this, arguments));
  }

  GitFetcher.prototype.setupMirrorFromCache = function () {
    var _ref = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* () {
      var tarballMirrorPath = this.getTarballMirrorPath();
      var tarballCachePath = this.getTarballCachePath();

      if (tarballMirrorPath == null) {
        return;
      }

      if (!(yield (_fs || _load_fs()).exists(tarballMirrorPath)) && (yield (_fs || _load_fs()).exists(tarballCachePath))) {
        // The tarball doesn't exists in the offline cache but does in the cache; we import it to the mirror
        yield (_fs || _load_fs()).mkdirp(path.dirname(tarballMirrorPath));
        yield (_fs || _load_fs()).copy(tarballCachePath, tarballMirrorPath, this.reporter);
      }
    });

    function setupMirrorFromCache() {
      return _ref.apply(this, arguments);
    }

    return setupMirrorFromCache;
  }();

  GitFetcher.prototype.getTarballMirrorPath = function getTarballMirrorPath() {
    var _ref2 = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {},
        _ref2$withCommit = _ref2.withCommit,
        withCommit = _ref2$withCommit === undefined ? true : _ref2$withCommit;

    var _url$parse = url.parse(this.reference),
        pathname = _url$parse.pathname;

    if (pathname == null) {
      return null;
    }

    var hash = this.hash;

    var packageFilename = withCommit && hash ? `${path.basename(pathname)}-${hash}` : `${path.basename(pathname)}`;

    if (packageFilename.startsWith(':')) {
      packageFilename = packageFilename.substr(1);
    }

    return this.config.getOfflineMirrorPath(packageFilename);
  };

  GitFetcher.prototype.getTarballCachePath = function getTarballCachePath() {
    return path.join(this.dest, (_constants || _load_constants()).TARBALL_FILENAME);
  };

  GitFetcher.prototype.getLocalPaths = function getLocalPaths(override) {
    var paths = [override ? path.resolve(this.config.cwd, override) : null, this.getTarballMirrorPath(), this.getTarballMirrorPath({ withCommit: false }), this.getTarballCachePath()];
    // $FlowFixMe: https://github.com/facebook/flow/issues/1414
    return paths.filter(function (path) {
      return path != null;
    });
  };

  GitFetcher.prototype.fetchFromLocal = function () {
    var _ref3 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (override) {
      var _this2 = this;

      var tarPaths = this.getLocalPaths(override);
      var stream = yield (_fs || _load_fs()).readFirstAvailableStream(tarPaths);

      return new (_promise || _load_promise()).default(function (resolve, reject) {
        if (!stream) {
          reject(new (_errors || _load_errors()).MessageError(_this2.reporter.lang('tarballNotInNetworkOrCache', _this2.reference, tarPaths)));
          return;
        }
        invariant(stream, 'cachedStream should be available at this point');
        // $FlowFixMe - This is available https://nodejs.org/api/fs.html#fs_readstream_path
        var tarballPath = stream.path;

        var untarStream = _this2._createUntarStream(_this2.dest);

        var hashStream = new (_crypto || _load_crypto()).HashStream();
        stream.pipe(hashStream).pipe(untarStream).on('finish', function () {
          var expectHash = _this2.hash;
          invariant(expectHash, 'Commit hash required');

          var actualHash = hashStream.getHash();

          // This condition is disabled because "expectHash" actually is the commit hash
          // This is a design issue that we'll need to fix (https://github.com/yarnpkg/yarn/pull/3449)
          if (true) {
            resolve({
              hash: expectHash
            });
          } else {
            reject(new (_errors || _load_errors()).SecurityError(_this2.config.reporter.lang('fetchBadHashWithPath', _this2.packageName, _this2.remote.reference, expectHash, actualHash)));
          }
        }).on('error', function (err) {
          reject(new (_errors || _load_errors()).MessageError(this.reporter.lang('fetchErrorCorrupt', err.message, tarballPath)));
        });
      });
    });

    function fetchFromLocal(_x2) {
      return _ref3.apply(this, arguments);
    }

    return fetchFromLocal;
  }();

  GitFetcher.prototype.hasPrepareScript = function () {
    var _ref4 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (git) {
      var manifestFile = yield git.getFile('package.json');

      if (manifestFile) {
        var scripts = JSON.parse(manifestFile).scripts;
        var _hasPrepareScript = Boolean(scripts && scripts.prepare);
        return _hasPrepareScript;
      }

      return false;
    });

    function hasPrepareScript(_x3) {
      return _ref4.apply(this, arguments);
    }

    return hasPrepareScript;
  }();

  GitFetcher.prototype.fetchFromExternal = function () {
    var _ref5 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* () {
      var hash = this.hash;
      invariant(hash, 'Commit hash required');

      var gitUrl = (_git || _load_git()).default.npmUrlToGitUrl(this.reference);
      var git = new (_git || _load_git()).default(this.config, gitUrl, hash);
      yield git.init();

      if (yield this.hasPrepareScript(git)) {
        yield this.fetchFromInstallAndPack(git);
      } else {
        yield this.fetchFromGitArchive(git);
      }

      return {
        hash
      };
    });

    function fetchFromExternal() {
      return _ref5.apply(this, arguments);
    }

    return fetchFromExternal;
  }();

  GitFetcher.prototype.fetchFromInstallAndPack = function () {
    var _ref6 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (git) {
      var prepareDirectory = this.config.getTemp(`${(_crypto || _load_crypto()).hash(git.gitUrl.repository)}.${git.hash}.prepare`);
      yield (_fs || _load_fs()).unlink(prepareDirectory);

      yield git.clone(prepareDirectory);

      var _ref7 = yield (_promise || _load_promise()).default.all([(_config || _load_config()).default.create({
        binLinks: true,
        cwd: prepareDirectory,
        disablePrepublish: true,
        production: false
      }, this.reporter), (_lockfile || _load_lockfile()).default.fromDirectory(prepareDirectory, this.reporter)]),
          prepareConfig = _ref7[0],
          prepareLockFile = _ref7[1];

      yield (0, (_install || _load_install()).install)(prepareConfig, this.reporter, {}, prepareLockFile);

      var tarballMirrorPath = this.getTarballMirrorPath();
      var tarballCachePath = this.getTarballCachePath();

      if (tarballMirrorPath) {
        yield this._packToTarball(prepareConfig, tarballMirrorPath);
      }
      if (tarballCachePath) {
        yield this._packToTarball(prepareConfig, tarballCachePath);
      }

      yield this._packToDirectory(prepareConfig, this.dest);

      yield (_fs || _load_fs()).unlink(prepareDirectory);
    });

    function fetchFromInstallAndPack(_x4) {
      return _ref6.apply(this, arguments);
    }

    return fetchFromInstallAndPack;
  }();

  GitFetcher.prototype._packToTarball = function () {
    var _ref8 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (config, path) {
      var tarballStream = yield this._createTarballStream(config);
      yield new (_promise || _load_promise()).default(function (resolve, reject) {
        var writeStream = fs.createWriteStream(path);
        tarballStream.on('error', reject);
        writeStream.on('error', reject);
        writeStream.on('end', resolve);
        writeStream.on('open', function () {
          tarballStream.pipe(writeStream);
        });
        writeStream.once('finish', resolve);
      });
    });

    function _packToTarball(_x5, _x6) {
      return _ref8.apply(this, arguments);
    }

    return _packToTarball;
  }();

  GitFetcher.prototype._packToDirectory = function () {
    var _ref9 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (config, dest) {
      var _this3 = this;

      var tarballStream = yield this._createTarballStream(config);
      yield new (_promise || _load_promise()).default(function (resolve, reject) {
        var untarStream = _this3._createUntarStream(dest);
        tarballStream.on('error', reject);
        untarStream.on('error', reject);
        untarStream.on('end', resolve);
        untarStream.once('finish', resolve);
        tarballStream.pipe(untarStream);
      });
    });

    function _packToDirectory(_x7, _x8) {
      return _ref9.apply(this, arguments);
    }

    return _packToDirectory;
  }();

  GitFetcher.prototype._createTarballStream = function _createTarballStream(config) {
    var savedPackedHeader = false;
    return (0, (_pack || _load_pack()).packTarball)(config, {
      mapHeader(header) {
        if (!savedPackedHeader) {
          savedPackedHeader = true;
          header.pax = header.pax || {};
          // add a custom data on the first header
          // in order to distinguish a tar from "git archive" and a tar from "pack" command
          header.pax.packed = PACKED_FLAG;
        }
        return header;
      }
    });
  };

  GitFetcher.prototype._createUntarStream = function _createUntarStream(dest) {
    var PREFIX = 'package/';
    var isPackedTarball = undefined;
    return tarFs.extract(dest, {
      dmode: 0o555, // all dirs should be readable
      fmode: 0o444, // all files should be readable
      chown: false, // don't chown. just leave as it is
      map: function map(header) {
        if (isPackedTarball === undefined) {
          isPackedTarball = header.pax && header.pax.packed === PACKED_FLAG;
        }
        if (isPackedTarball) {
          header.name = header.name.substr(PREFIX.length);
        }
      }
    });
  };

  GitFetcher.prototype.fetchFromGitArchive = function () {
    var _ref10 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (git) {
      yield git.clone(this.dest);
      var tarballMirrorPath = this.getTarballMirrorPath();
      var tarballCachePath = this.getTarballCachePath();

      if (tarballMirrorPath) {
        yield git.archive(tarballMirrorPath);
      }

      if (tarballCachePath) {
        yield git.archive(tarballCachePath);
      }
    });

    function fetchFromGitArchive(_x9) {
      return _ref10.apply(this, arguments);
    }

    return fetchFromGitArchive;
  }();

  GitFetcher.prototype._fetch = function _fetch() {
    var _this4 = this;

    return this.fetchFromLocal().catch(function (err) {
      return _this4.fetchFromExternal();
    });
  };

  return GitFetcher;
}((_baseFetcher || _load_baseFetcher()).default);

exports.default = GitFetcher;

/***/ 
