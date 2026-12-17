// yarn@1.22.22 lib/cli.js - webpack module 300

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.LocalTarballFetcher = undefined;

var _getIterator2;

function _load_getIterator() {
  return _getIterator2 = _interopRequireDefault(require("./4.js"));
}

var _from;

function _load_from() {
  return _from = _interopRequireDefault(require("./53.js"));
}

var _set;

function _load_set() {
  return _set = _interopRequireDefault(require("./16.js"));
}

var _extends2;

function _load_extends() {
  return _extends2 = _interopRequireDefault(require("./24.js"));
}

var _promise;

function _load_promise() {
  return _promise = _interopRequireDefault(require("./7.js"));
}

var _keys;

function _load_keys() {
  return _keys = _interopRequireDefault(require("./14.js"));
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

var _constants;

function _load_constants() {
  return _constants = _interopRequireWildcard(require("./13.js"));
}

var _baseFetcher;

function _load_baseFetcher() {
  return _baseFetcher = _interopRequireDefault(require("./156.js"));
}

var _fs;

function _load_fs() {
  return _fs = _interopRequireWildcard(require("./8.js"));
}

var _misc;

function _load_misc() {
  return _misc = require("./28.js");
}

var _normalizeUrl;

function _load_normalizeUrl() {
  return _normalizeUrl = _interopRequireDefault(require("./372.js"));
}

function _interopRequireWildcard(obj) { if (obj && obj.__esModule) { return obj; } else { var newObj = {}; if (obj != null) { for (var key in obj) { if (Object.prototype.hasOwnProperty.call(obj, key)) newObj[key] = obj[key]; } } newObj.default = obj; return newObj; } }

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var crypto = require("crypto");
var path = require("path");
var tarFs = require("./184.js");
var url = require("../../shims/url.js");
var fs = require("fs");
var stream = require("stream");
var gunzip = require("./682.js");
var invariant = require("./15.js");
var ssri = require("./93.js");

var RE_URL_NAME_MATCH = /\/(?:(@[^/]+)(?:\/|%2f))?[^/]+\/(?:-|_attachments)\/(?:@[^/]+\/)?([^/]+)$/;

var isHashAlgorithmSupported = function isHashAlgorithmSupported(name) {
  var cachedResult = isHashAlgorithmSupported.__cache[name];
  if (cachedResult != null) {
    return cachedResult;
  }
  var supported = true;
  try {
    crypto.createHash(name);
  } catch (error) {
    if (error.message !== 'Digest method not supported') {
      throw error;
    }
    supported = false;
  }

  isHashAlgorithmSupported.__cache[name] = supported;
  return supported;
};
isHashAlgorithmSupported.__cache = {};

var TarballFetcher = function (_BaseFetcher) {
  (0, (_inherits2 || _load_inherits()).default)(TarballFetcher, _BaseFetcher);

  function TarballFetcher() {
    var _temp, _this, _ret;

    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, TarballFetcher);

    for (var _len = arguments.length, args = Array(_len), _key = 0; _key < _len; _key++) {
      args[_key] = arguments[_key];
    }

    return _ret = (_temp = (_this = (0, (_possibleConstructorReturn2 || _load_possibleConstructorReturn()).default)(this, _BaseFetcher.call.apply(_BaseFetcher, [this].concat(args))), _this), _this.validateError = null, _this.validateIntegrity = null, _temp), (0, (_possibleConstructorReturn2 || _load_possibleConstructorReturn()).default)(_this, _ret);
  }

  TarballFetcher.prototype.setupMirrorFromCache = function () {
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

  TarballFetcher.prototype.getTarballCachePath = function getTarballCachePath() {
    return path.join(this.dest, (_constants || _load_constants()).TARBALL_FILENAME);
  };

  TarballFetcher.prototype.getTarballMirrorPath = function getTarballMirrorPath() {
    var _url$parse = url.parse(this.reference),
        pathname = _url$parse.pathname;

    if (pathname == null) {
      return null;
    }

    var match = pathname.match(RE_URL_NAME_MATCH);

    var packageFilename = void 0;
    if (match) {
      var scope = match[1],
          tarballBasename = match[2];

      packageFilename = scope ? `${scope}-${tarballBasename}` : tarballBasename;
    } else {
      // fallback to base name
      packageFilename = path.basename(pathname);
    }

    return this.config.getOfflineMirrorPath(packageFilename);
  };

  TarballFetcher.prototype.createExtractor = function createExtractor(resolve, reject, tarballPath) {
    var _this2 = this;

    var hashInfo = this._supportedIntegrity({ hashOnly: true });
    var integrityInfo = this._supportedIntegrity({ hashOnly: false });

    var now = new Date();

    var fs = require("fs");
    var patchedFs = (0, (_assign || _load_assign()).default)({}, fs, {
      utimes: function utimes(path, atime, mtime, cb) {
        fs.stat(path, function (err, stat) {
          if (err) {
            cb(err);
            return;
          }
          if (stat.isDirectory()) {
            fs.utimes(path, atime, mtime, cb);
            return;
          }
          fs.open(path, 'a', function (err, fd) {
            if (err) {
              cb(err);
              return;
            }
            fs.futimes(fd, atime, mtime, function (err) {
              if (err) {
                fs.close(fd, function () {
                  return cb(err);
                });
              } else {
                fs.close(fd, function (err) {
                  return cb(err);
                });
              }
            });
          });
        });
      }
    });

    var hashValidateStream = new ssri.integrityStream(hashInfo);
    var integrityValidateStream = new ssri.integrityStream(integrityInfo);

    var untarStream = tarFs.extract(this.dest, {
      strip: 1,
      dmode: 0o755, // all dirs should be readable
      fmode: 0o644, // all files should be readable
      chown: false, // don't chown. just leave as it is
      map: function map(header) {
        header.mtime = now;
        if (header.linkname) {
          var basePath = path.posix.dirname(path.join('/', header.name));
          var jailPath = path.posix.join(basePath, header.linkname);
          header.linkname = path.posix.relative('/', jailPath);
        }
        return header;
      },
      fs: patchedFs
    });
    var extractorStream = gunzip();

    hashValidateStream.once('error', function (err) {
      _this2.validateError = err;
    });
    integrityValidateStream.once('error', function (err) {
      _this2.validateError = err;
    });
    integrityValidateStream.once('integrity', function (sri) {
      _this2.validateIntegrity = sri;
    });

    untarStream.on('error', function (err) {
      reject(new (_errors || _load_errors()).MessageError(_this2.config.reporter.lang('errorExtractingTarball', err.message, tarballPath)));
    });

    extractorStream.pipe(untarStream).on('finish', function () {
      var error = _this2.validateError;
      var hexDigest = _this2.validateIntegrity ? _this2.validateIntegrity.hexDigest() : '';
      if (_this2.config.updateChecksums && _this2.remote.integrity && _this2.validateIntegrity && _this2.remote.integrity !== _this2.validateIntegrity.toString()) {
        _this2.remote.integrity = _this2.validateIntegrity.toString();
      } else if (_this2.validateIntegrity) {
        _this2.remote.cacheIntegrity = _this2.validateIntegrity.toString();
      }

      if (integrityInfo.integrity && (0, (_keys || _load_keys()).default)(integrityInfo.integrity).length === 0) {
        return reject(new (_errors || _load_errors()).SecurityError(_this2.config.reporter.lang('fetchBadIntegrityAlgorithm', _this2.packageName, _this2.remote.reference)));
      }

      if (error) {
        if (_this2.config.updateChecksums) {
          _this2.remote.integrity = error.found.toString();
        } else {
          return reject(new (_errors || _load_errors()).SecurityError(_this2.config.reporter.lang('fetchBadHashWithPath', _this2.packageName, _this2.remote.reference, error.found.toString(), error.expected.toString())));
        }
      }

      return resolve({
        hash: _this2.hash || hexDigest
      });
    });

    return { hashValidateStream, integrityValidateStream, extractorStream };
  };

  TarballFetcher.prototype.getLocalPaths = function getLocalPaths(override) {
    var paths = [override ? path.resolve(this.config.cwd, override) : null, this.getTarballMirrorPath(), this.getTarballCachePath()];
    // $FlowFixMe: https://github.com/facebook/flow/issues/1414
    return paths.filter(function (path) {
      return path != null;
    });
  };

  TarballFetcher.prototype.fetchFromLocal = function () {
    var _ref2 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (override) {
      var _this3 = this;

      var tarPaths = this.getLocalPaths(override);
      var stream = yield (_fs || _load_fs()).readFirstAvailableStream(tarPaths);

      return new (_promise || _load_promise()).default(function (resolve, reject) {
        if (!stream) {
          reject(new (_errors || _load_errors()).MessageError(_this3.reporter.lang('tarballNotInNetworkOrCache', _this3.reference, tarPaths)));
          return;
        }
        invariant(stream, 'stream should be available at this point');
        // $FlowFixMe - This is available https://nodejs.org/api/fs.html#fs_readstream_path
        var tarballPath = stream.path;

        var _createExtractor = _this3.createExtractor(resolve, reject, tarballPath),
            hashValidateStream = _createExtractor.hashValidateStream,
            integrityValidateStream = _createExtractor.integrityValidateStream,
            extractorStream = _createExtractor.extractorStream;

        stream.pipe(hashValidateStream);
        hashValidateStream.pipe(integrityValidateStream);

        integrityValidateStream.pipe(extractorStream).on('error', function (err) {
          reject(new (_errors || _load_errors()).MessageError(_this3.config.reporter.lang('fetchErrorCorrupt', err.message, tarballPath)));
        });
      });
    });

    function fetchFromLocal(_x) {
      return _ref2.apply(this, arguments);
    }

    return fetchFromLocal;
  }();

  TarballFetcher.prototype.fetchFromExternal = function () {
    var _ref3 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* () {
      var _this4 = this;

      var registry = this.config.registries[this.registry];

      try {
        var headers = this.requestHeaders();
        return yield registry.request(this.reference, {
          headers: (0, (_extends2 || _load_extends()).default)({
            'Accept-Encoding': 'gzip'
          }, headers),
          buffer: true,
          process: function process(req, resolve, reject) {
            // should we save this to the offline cache?
            var tarballMirrorPath = _this4.getTarballMirrorPath();
            var tarballCachePath = _this4.getTarballCachePath();

            var _createExtractor2 = _this4.createExtractor(resolve, reject),
                hashValidateStream = _createExtractor2.hashValidateStream,
                integrityValidateStream = _createExtractor2.integrityValidateStream,
                extractorStream = _createExtractor2.extractorStream;

            req.pipe(hashValidateStream);
            hashValidateStream.pipe(integrityValidateStream);

            if (tarballMirrorPath) {
              integrityValidateStream.pipe(fs.createWriteStream(tarballMirrorPath)).on('error', reject);
            }

            if (tarballCachePath) {
              integrityValidateStream.pipe(fs.createWriteStream(tarballCachePath)).on('error', reject);
            }

            integrityValidateStream.pipe(extractorStream).on('error', reject);
          }
        }, this.packageName);
      } catch (err) {
        var tarballMirrorPath = this.getTarballMirrorPath();
        var tarballCachePath = this.getTarballCachePath();

        if (tarballMirrorPath && (yield (_fs || _load_fs()).exists(tarballMirrorPath))) {
          yield (_fs || _load_fs()).unlink(tarballMirrorPath);
        }

        if (tarballCachePath && (yield (_fs || _load_fs()).exists(tarballCachePath))) {
          yield (_fs || _load_fs()).unlink(tarballCachePath);
        }

        throw err;
      }
    });

    function fetchFromExternal() {
      return _ref3.apply(this, arguments);
    }

    return fetchFromExternal;
  }();

  TarballFetcher.prototype.requestHeaders = function requestHeaders() {
    var registry = this.config.registries.yarn;
    var config = registry.config;
    var requestParts = urlParts(this.reference);
    return (0, (_keys || _load_keys()).default)(config).reduce(function (headers, option) {
      var parts = option.split(':');
      if (parts.length === 3 && parts[1] === '_header') {
        var registryParts = urlParts(parts[0]);
        if (requestParts.host === registryParts.host && requestParts.path.startsWith(registryParts.path)) {
          var headerName = parts[2];
          var headerValue = config[option];
          headers[headerName] = headerValue;
        }
      }
      return headers;
    }, {});
  };

  TarballFetcher.prototype._fetch = function _fetch() {
    var _this5 = this;

    var isFilePath = this.reference.startsWith('file:');
    this.reference = (0, (_misc || _load_misc()).removePrefix)(this.reference, 'file:');
    var urlParse = url.parse(this.reference);

    // legacy support for local paths in yarn.lock entries
    var isRelativePath = urlParse.protocol ? urlParse.protocol.match(/^[a-z]:$/i) : urlParse.pathname ? urlParse.pathname.match(/^(?:\.{1,2})?[\\\/]/) : false;

    if (isFilePath || isRelativePath) {
      return this.fetchFromLocal(this.reference);
    }

    return this.fetchFromLocal().catch(function (err) {
      return _this5.fetchFromExternal();
    });
  };

  TarballFetcher.prototype._findIntegrity = function _findIntegrity(_ref4) {
    var hashOnly = _ref4.hashOnly;

    if (this.remote.integrity && !hashOnly) {
      return ssri.parse(this.remote.integrity);
    }
    if (this.hash) {
      return ssri.fromHex(this.hash, 'sha1');
    }
    return null;
  };

  TarballFetcher.prototype._supportedIntegrity = function _supportedIntegrity(_ref5) {
    var hashOnly = _ref5.hashOnly;

    var expectedIntegrity = this._findIntegrity({ hashOnly }) || {};
    var expectedIntegrityAlgorithms = (0, (_keys || _load_keys()).default)(expectedIntegrity);
    var shouldValidateIntegrity = (this.hash || this.remote.integrity) && !this.config.updateChecksums;

    if (expectedIntegrityAlgorithms.length === 0 && (!shouldValidateIntegrity || hashOnly)) {
      var _algorithms = this.config.updateChecksums ? ['sha512'] : ['sha1'];
      // for consistency, return sha1 for packages without a remote integrity (eg. github)
      return { integrity: null, algorithms: _algorithms };
    }

    var algorithms = new (_set || _load_set()).default(['sha512', 'sha1']);
    var integrity = {};
    for (var _iterator = expectedIntegrityAlgorithms, _isArray = Array.isArray(_iterator), _i = 0, _iterator = _isArray ? _iterator : (0, (_getIterator2 || _load_getIterator()).default)(_iterator);;) {
      var _ref6;

      if (_isArray) {
        if (_i >= _iterator.length) break;
        _ref6 = _iterator[_i++];
      } else {
        _i = _iterator.next();
        if (_i.done) break;
        _ref6 = _i.value;
      }

      var algorithm = _ref6;

      if (isHashAlgorithmSupported(algorithm)) {
        algorithms.add(algorithm);
        integrity[algorithm] = expectedIntegrity[algorithm];
      }
    }

    return { integrity, algorithms: (0, (_from || _load_from()).default)(algorithms) };
  };

  return TarballFetcher;
}((_baseFetcher || _load_baseFetcher()).default);

exports.default = TarballFetcher;

var LocalTarballFetcher = exports.LocalTarballFetcher = function (_TarballFetcher) {
  (0, (_inherits2 || _load_inherits()).default)(LocalTarballFetcher, _TarballFetcher);

  function LocalTarballFetcher() {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, LocalTarballFetcher);
    return (0, (_possibleConstructorReturn2 || _load_possibleConstructorReturn()).default)(this, _TarballFetcher.apply(this, arguments));
  }

  LocalTarballFetcher.prototype._fetch = function _fetch() {
    return this.fetchFromLocal(this.reference);
  };

  return LocalTarballFetcher;
}(TarballFetcher);

function urlParts(requestUrl) {
  var normalizedUrl = (0, (_normalizeUrl || _load_normalizeUrl()).default)(requestUrl);
  var parsed = url.parse(normalizedUrl);
  var host = parsed.host || '';
  var path = parsed.path || '';
  return { host, path };
}

/***/ 
