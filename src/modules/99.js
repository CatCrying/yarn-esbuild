// yarn@1.22.22 lib/cli.js - webpack module 99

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

exports.explodeHostedGitFragment = explodeHostedGitFragment;

var _errors;

function _load_errors() {
  return _errors = require("./6.js");
}

var _index;

function _load_index() {
  return _index = require("./61.js");
}

var _gitResolver;

function _load_gitResolver() {
  return _gitResolver = _interopRequireDefault(require("./119.js"));
}

var _exoticResolver;

function _load_exoticResolver() {
  return _exoticResolver = _interopRequireDefault(require("./85.js"));
}

var _git;

function _load_git() {
  return _git = _interopRequireDefault(require("./205.js"));
}

var _guessName;

function _load_guessName() {
  return _guessName = _interopRequireDefault(require("./159.js"));
}

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

function parseHash(fragment) {
  var hashPosition = fragment.indexOf('#');
  return hashPosition === -1 ? '' : fragment.substr(hashPosition + 1);
}

function explodeHostedGitFragment(fragment, reporter) {
  var hash = parseHash(fragment);

  var preParts = fragment.split('@');
  if (preParts.length > 2) {
    fragment = preParts[1] + '@' + preParts[2];
  }

  var parts = fragment.replace(/(.*?)#.*/, '$1') // Strip hash
  .replace(/.*:(.*)/, '$1') // Strip prefixed protocols
  .replace(/.git$/, '') // Strip the .git suffix
  .split('/');

  var user = parts[parts.length - 2];
  var repo = parts[parts.length - 1];

  if (user === undefined || repo === undefined) {
    throw new (_errors || _load_errors()).MessageError(reporter.lang('invalidHostedGitFragment', fragment));
  }

  return {
    user,
    repo,
    hash
  };
}

var HostedGitResolver = function (_ExoticResolver) {
  (0, (_inherits2 || _load_inherits()).default)(HostedGitResolver, _ExoticResolver);

  function HostedGitResolver(request, fragment) {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, HostedGitResolver);

    var _this = (0, (_possibleConstructorReturn2 || _load_possibleConstructorReturn()).default)(this, _ExoticResolver.call(this, request, fragment));

    var exploded = _this.exploded = explodeHostedGitFragment(fragment, _this.reporter);
    var user = exploded.user,
        repo = exploded.repo,
        hash = exploded.hash;

    _this.user = user;
    _this.repo = repo;
    _this.hash = hash;
    return _this;
  }

  HostedGitResolver.getTarballUrl = function getTarballUrl(exploded, commit) {
    exploded;
    commit;
    throw new Error('Not implemented');
  };

  HostedGitResolver.getGitHTTPUrl = function getGitHTTPUrl(exploded) {
    exploded;
    throw new Error('Not implemented');
  };

  HostedGitResolver.getGitHTTPBaseUrl = function getGitHTTPBaseUrl(exploded) {
    exploded;
    throw new Error('Not implemented');
  };

  HostedGitResolver.getGitSSHUrl = function getGitSSHUrl(exploded) {
    exploded;
    throw new Error('Not implemented');
  };

  HostedGitResolver.getHTTPFileUrl = function getHTTPFileUrl(exploded, filename, commit) {
    exploded;
    filename;
    commit;
    throw new Error('Not implemented');
  };

  HostedGitResolver.prototype.getRefOverHTTP = function () {
    var _ref = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (url) {
      var gitUrl = (_git || _load_git()).default.npmUrlToGitUrl(url);
      var client = new (_git || _load_git()).default(this.config, gitUrl, this.hash);

      var out = yield this.config.requestManager.request({
        url: `${url}/info/refs?service=git-upload-pack`,
        queue: this.resolver.fetchingQueue
      });

      if (out) {
        // clean up output
        var lines = out.trim().split('\n');

        // remove first two lines which contains compatibility info etc
        lines = lines.slice(2);

        // remove last line which contains the terminator "0000"
        lines.pop();

        // remove line lengths from start of each line
        lines = lines.map(function (line) {
          return line.slice(4);
        });

        out = lines.join('\n');
      } else {
        throw new Error(this.reporter.lang('hostedGitResolveError'));
      }

      return client.setRefHosted(out);
    });

    function getRefOverHTTP(_x) {
      return _ref.apply(this, arguments);
    }

    return getRefOverHTTP;
  }();

  HostedGitResolver.prototype.resolveOverHTTP = function () {
    var _ref2 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (url) {
      var _this2 = this;

      var commit = yield this.getRefOverHTTP(url);
      var config = this.config;


      var tarballUrl = this.constructor.getTarballUrl(this.exploded, commit);

      var tryRegistry = function () {
        var _ref3 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (registry) {
          var filename = (_index || _load_index()).registries[registry].filename;

          var href = _this2.constructor.getHTTPFileUrl(_this2.exploded, filename, commit);
          var file = yield config.requestManager.request({
            url: href,
            queue: _this2.resolver.fetchingQueue
          });
          if (!file) {
            return null;
          }

          var json = yield config.readJson(href, function () {
            return JSON.parse(file);
          });
          json._uid = commit;
          json._remote = {
            resolved: tarballUrl,
            type: 'tarball',
            reference: tarballUrl,
            registry
          };
          return json;
        });

        return function tryRegistry(_x3) {
          return _ref3.apply(this, arguments);
        };
      }();

      var file = yield tryRegistry(this.registry);
      if (file) {
        return file;
      }

      for (var registry in (_index || _load_index()).registries) {
        if (registry === this.registry) {
          continue;
        }

        var _file = yield tryRegistry(registry);
        if (_file) {
          return _file;
        }
      }

      return {
        name: (0, (_guessName || _load_guessName()).default)(url),
        version: '0.0.0',
        _uid: commit,
        _remote: {
          resolved: tarballUrl,
          type: 'tarball',
          reference: tarballUrl,
          registry: 'npm',
          hash: undefined
        }
      };
    });

    function resolveOverHTTP(_x2) {
      return _ref2.apply(this, arguments);
    }

    return resolveOverHTTP;
  }();

  HostedGitResolver.prototype.hasHTTPCapability = function () {
    var _ref4 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (url) {
      return (yield this.config.requestManager.request({
        url,
        method: 'HEAD',
        queue: this.resolver.fetchingQueue,
        followRedirect: false
      })) !== false;
    });

    function hasHTTPCapability(_x4) {
      return _ref4.apply(this, arguments);
    }

    return hasHTTPCapability;
  }();

  HostedGitResolver.prototype.resolve = function () {
    var _ref5 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* () {
      // If we already have the tarball, just return it without having to make any HTTP requests.
      var shrunk = this.request.getLocked('tarball');
      if (shrunk) {
        return shrunk;
      }

      var httpUrl = this.constructor.getGitHTTPUrl(this.exploded);
      var httpBaseUrl = this.constructor.getGitHTTPBaseUrl(this.exploded);
      var sshUrl = this.constructor.getGitSSHUrl(this.exploded);

      // If we can access the files over HTTP then we should as it's MUCH faster than git
      // archive and tarball unarchiving. The HTTP API is only available for public repos
      // though.
      if (yield this.hasHTTPCapability(httpBaseUrl)) {
        return this.resolveOverHTTP(httpUrl);
      }

      // If the url is accessible over git archive then we should immediately delegate to
      // the git resolver.
      //
      // NOTE: Here we use a different url than when we delegate to the git resolver later on.
      // This is because `git archive` requires access over ssh and github only allows that
      // if you have write permissions
      var sshGitUrl = (_git || _load_git()).default.npmUrlToGitUrl(sshUrl);
      if (yield (_git || _load_git()).default.hasArchiveCapability(sshGitUrl)) {
        var archiveClient = new (_git || _load_git()).default(this.config, sshGitUrl, this.hash);
        var commit = yield archiveClient.init();
        return this.fork((_gitResolver || _load_gitResolver()).default, true, `${sshUrl}#${commit}`);
      }

      // fallback to the plain git resolver
      return this.fork((_gitResolver || _load_gitResolver()).default, true, sshUrl);
    });

    function resolve() {
      return _ref5.apply(this, arguments);
    }

    return resolve;
  }();

  return HostedGitResolver;
}((_exoticResolver || _load_exoticResolver()).default);

exports.default = HostedGitResolver;

/***/ 
