// yarn@1.22.22 lib/cli.js - webpack module 530

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});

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

var _tarballFetcher;

function _load_tarballFetcher() {
  return _tarballFetcher = _interopRequireDefault(require("./300.js"));
}

var _exoticResolver;

function _load_exoticResolver() {
  return _exoticResolver = _interopRequireDefault(require("./85.js"));
}

var _gitResolver;

function _load_gitResolver() {
  return _gitResolver = _interopRequireDefault(require("./119.js"));
}

var _guessName;

function _load_guessName() {
  return _guessName = _interopRequireDefault(require("./159.js"));
}

var _version;

function _load_version() {
  return _version = _interopRequireWildcard(require("./209.js"));
}

var _crypto;

function _load_crypto() {
  return _crypto = _interopRequireWildcard(require("./158.js"));
}

var _fs;

function _load_fs() {
  return _fs = _interopRequireWildcard(require("./8.js"));
}

function _interopRequireWildcard(obj) { if (obj && obj.__esModule) { return obj; } else { var newObj = {}; if (obj != null) { for (var key in obj) { if (Object.prototype.hasOwnProperty.call(obj, key)) newObj[key] = obj[key]; } } newObj.default = obj; return newObj; } }

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var invariant = require("./15.js");

var TarballResolver = function (_ExoticResolver) {
  (0, (_inherits2 || _load_inherits()).default)(TarballResolver, _ExoticResolver);

  function TarballResolver(request, fragment) {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, TarballResolver);

    var _this = (0, (_possibleConstructorReturn2 || _load_possibleConstructorReturn()).default)(this, _ExoticResolver.call(this, request, fragment));

    var _versionUtil$explodeH = (_version || _load_version()).explodeHashedUrl(fragment),
        hash = _versionUtil$explodeH.hash,
        url = _versionUtil$explodeH.url;

    _this.hash = hash;
    _this.url = url;
    return _this;
  }

  TarballResolver.isVersion = function isVersion(pattern) {
    // we can sometimes match git urls which we don't want
    if ((_gitResolver || _load_gitResolver()).default.isVersion(pattern)) {
      return false;
    }

    // full http url
    if (pattern.startsWith('http://') || pattern.startsWith('https://')) {
      return true;
    }

    // local file reference - ignore patterns with names
    if (pattern.indexOf('@') < 0) {
      if (pattern.endsWith('.tgz') || pattern.endsWith('.tar.gz')) {
        return true;
      }
    }

    return false;
  };

  TarballResolver.prototype.resolve = function () {
    var _ref = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* () {
      var shrunk = this.request.getLocked('tarball');
      if (shrunk) {
        return shrunk;
      }

      var url = this.url;
      var hash = this.hash,
          registry = this.registry;

      var pkgJson = void 0;

      // generate temp directory
      var dest = this.config.getTemp((_crypto || _load_crypto()).hash(url));

      if (yield this.config.isValidModuleDest(dest)) {
        var _ref2 = yield this.config.readPackageMetadata(dest);
        // load from local cache


        pkgJson = _ref2.package;
        hash = _ref2.hash;
        registry = _ref2.registry;
      } else {
        // delete if invalid
        yield (_fs || _load_fs()).unlink(dest);

        var fetcher = new (_tarballFetcher || _load_tarballFetcher()).default(dest, {
          type: 'tarball',
          reference: url,
          registry,
          hash
        }, this.config);

        // fetch file and get it's hash
        var fetched = yield fetcher.fetch({
          name: (0, (_guessName || _load_guessName()).default)(url),
          version: '0.0.0',
          _registry: 'npm'
        });
        pkgJson = fetched.package;
        hash = fetched.hash;

        registry = pkgJson._registry;
        invariant(registry, 'expected registry');
      }

      // use the commit/tarball hash as the uid as we can't rely on the version as it's not
      // in the registry
      pkgJson._uid = hash;

      // set remote so it can be "fetched"
      pkgJson._remote = {
        type: 'copy',
        resolved: `${url}#${hash}`,
        hash,
        registry,
        reference: dest
      };

      return pkgJson;
    });

    function resolve() {
      return _ref.apply(this, arguments);
    }

    return resolve;
  }();

  return TarballResolver;
}((_exoticResolver || _load_exoticResolver()).default);

exports.default = TarballResolver;

/***/ 
