// yarn@1.22.22 lib/cli.js - webpack module 205

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});

var _from;

function _load_from() {
  return _from = _interopRequireDefault(require("./53.js"));
}

var _asyncToGenerator2;

function _load_asyncToGenerator() {
  return _asyncToGenerator2 = _interopRequireDefault(require("./2.js"));
}

var _classCallCheck2;

function _load_classCallCheck() {
  return _classCallCheck2 = _interopRequireDefault(require("./3.js"));
}

var _extends2;

function _load_extends() {
  return _extends2 = _interopRequireDefault(require("./24.js"));
}

var _invariant;

function _load_invariant() {
  return _invariant = _interopRequireDefault(require("./15.js"));
}

var _string_decoder;

function _load_string_decoder() {
  return _string_decoder = require("string_decoder");
}

var _tarFs;

function _load_tarFs() {
  return _tarFs = _interopRequireDefault(require("./184.js"));
}

var _tarStream;

function _load_tarStream() {
  return _tarStream = _interopRequireDefault(require("./431.js"));
}

var _url;

function _load_url() {
  return _url = _interopRequireDefault(require("../../shims/url.js"));
}

var _fs;

function _load_fs() {
  return _fs = require("fs");
}

var _errors;

function _load_errors() {
  return _errors = require("./6.js");
}

var _gitSpawn;

function _load_gitSpawn() {
  return _gitSpawn = require("./310.js");
}

var _gitRefResolver;

function _load_gitRefResolver() {
  return _gitRefResolver = require("./538.js");
}

var _crypto;

function _load_crypto() {
  return _crypto = _interopRequireWildcard(require("./158.js"));
}

var _fs2;

function _load_fs2() {
  return _fs2 = _interopRequireWildcard(require("./8.js"));
}

var _map;

function _load_map() {
  return _map = _interopRequireDefault(require("./51.js"));
}

var _misc;

function _load_misc() {
  return _misc = require("./28.js");
}

function _interopRequireWildcard(obj) { if (obj && obj.__esModule) { return obj; } else { var newObj = {}; if (obj != null) { for (var key in obj) { if (Object.prototype.hasOwnProperty.call(obj, key)) newObj[key] = obj[key]; } } newObj.default = obj; return newObj; } }

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var GIT_PROTOCOL_PREFIX = 'git+';

var SSH_PROTOCOL = 'ssh:';
var SCP_PATH_PREFIX = '/:';
var FILE_PROTOCOL = 'file:';
var GIT_VALID_REF_LINE_REGEXP = /^([a-fA-F0-9]+|ref)/;

var validRef = function validRef(line) {
  return GIT_VALID_REF_LINE_REGEXP.exec(line);
};

var supportsArchiveCache = (0, (_map || _load_map()).default)({
  'github.com': false // not support, doubt they will ever support it
});

var handleSpawnError = function handleSpawnError(err) {
  if (err instanceof (_errors || _load_errors()).ProcessSpawnError) {
    throw err;
  }
};

var SHORTHAND_SERVICES = (0, (_map || _load_map()).default)({
  'github:': function github(parsedUrl) {
    return (0, (_extends2 || _load_extends()).default)({}, parsedUrl, {
      slashes: true,
      auth: 'git',
      protocol: SSH_PROTOCOL,
      host: 'github.com',
      hostname: 'github.com',
      pathname: `/${parsedUrl.hostname}${parsedUrl.pathname}`
    });
  },
  'bitbucket:': function bitbucket(parsedUrl) {
    return (0, (_extends2 || _load_extends()).default)({}, parsedUrl, {
      slashes: true,
      auth: 'git',
      protocol: SSH_PROTOCOL,
      host: 'bitbucket.com',
      hostname: 'bitbucket.com',
      pathname: `/${parsedUrl.hostname}${parsedUrl.pathname}`
    });
  }
});

var Git = function () {
  function Git(config, gitUrl, hash) {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, Git);

    this.supportsArchive = false;
    this.fetched = false;
    this.config = config;
    this.reporter = config.reporter;
    this.hash = hash;
    this.ref = hash;
    this.gitUrl = gitUrl;
    this.cwd = this.config.getTemp((_crypto || _load_crypto()).hash(this.gitUrl.repository));
  }

  /**
   * npm URLs contain a 'git+' scheme prefix, which is not understood by git.
   * git "URLs" also allow an alternative scp-like syntax, so they're not standard URLs.
   */
  Git.npmUrlToGitUrl = function npmUrlToGitUrl(npmUrl) {
    npmUrl = (0, (_misc || _load_misc()).removePrefix)(npmUrl, GIT_PROTOCOL_PREFIX);

    var parsed = (_url || _load_url()).default.parse(npmUrl);
    var expander = parsed.protocol && SHORTHAND_SERVICES[parsed.protocol];

    if (expander) {
      parsed = expander(parsed);
    }

    // Special case in npm, where ssh:// prefix is stripped to pass scp-like syntax
    // which in git works as remote path only if there are no slashes before ':'.
    // See #3146.
    if (parsed.protocol === SSH_PROTOCOL && parsed.hostname && parsed.path && parsed.path.startsWith(SCP_PATH_PREFIX) && parsed.port === null) {
      var auth = parsed.auth ? parsed.auth + '@' : '';
      var pathname = parsed.path.slice(SCP_PATH_PREFIX.length);
      return {
        hostname: parsed.hostname,
        protocol: parsed.protocol,
        repository: `${auth}${parsed.hostname}:${pathname}`
      };
    }

    // git local repos are specified as `git+file:` and a filesystem path, not a url.
    var repository = void 0;
    if (parsed.protocol === FILE_PROTOCOL) {
      repository = parsed.path;
    } else {
      repository = (_url || _load_url()).default.format((0, (_extends2 || _load_extends()).default)({}, parsed, { hash: '' }));
    }

    return {
      hostname: parsed.hostname || null,
      protocol: parsed.protocol || FILE_PROTOCOL,
      repository: repository || ''
    };
  };

  /**
   * Check if the host specified in the input `gitUrl` has archive capability.
   */

  Git.hasArchiveCapability = function () {
    var _ref = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (ref) {
      var hostname = ref.hostname;
      if (ref.protocol !== 'ssh:' || hostname == null) {
        return false;
      }

      if (hostname in supportsArchiveCache) {
        return supportsArchiveCache[hostname];
      }

      try {
        yield (0, (_gitSpawn || _load_gitSpawn()).spawn)(['archive', `--remote=${ref.repository}`, 'HEAD', Date.now() + '']);
        throw new Error();
      } catch (err) {
        handleSpawnError(err);
        var supports = err.message.indexOf('did not match any files') >= 0;
        return supportsArchiveCache[hostname] = supports;
      }
    });

    function hasArchiveCapability(_x) {
      return _ref.apply(this, arguments);
    }

    return hasArchiveCapability;
  }();

  /**
   * Check if the input `target` is a 5-40 character hex commit hash.
   */

  Git.repoExists = function () {
    var _ref2 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (ref) {
      var isLocal = ref.protocol === FILE_PROTOCOL;

      try {
        if (isLocal) {
          yield (0, (_gitSpawn || _load_gitSpawn()).spawn)(['show-ref', '-t'], { cwd: ref.repository });
        } else {
          yield (0, (_gitSpawn || _load_gitSpawn()).spawn)(['ls-remote', '-t', ref.repository]);
        }
        return true;
      } catch (err) {
        handleSpawnError(err);
        return false;
      }
    });

    function repoExists(_x2) {
      return _ref2.apply(this, arguments);
    }

    return repoExists;
  }();

  Git.replaceProtocol = function replaceProtocol(ref, protocol) {
    return {
      hostname: ref.hostname,
      protocol,
      repository: ref.repository.replace(/^(?:git|http):/, protocol)
    };
  };

  /**
   * Attempt to upgrade insecure protocols to secure protocol
   */


  Git.secureGitUrl = function () {
    var _ref3 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (ref, hash, reporter) {
      if ((0, (_gitRefResolver || _load_gitRefResolver()).isCommitSha)(hash)) {
        // this is cryptographically secure
        return ref;
      }

      if (ref.protocol === 'git:') {
        var secureUrl = Git.replaceProtocol(ref, 'https:');
        if (yield Git.repoExists(secureUrl)) {
          return secureUrl;
        } else {
          reporter.warn(reporter.lang('downloadGitWithoutCommit', ref.repository));
          return ref;
        }
      }

      if (ref.protocol === 'http:') {
        var secureRef = Git.replaceProtocol(ref, 'https:');
        if (yield Git.repoExists(secureRef)) {
          return secureRef;
        } else {
          reporter.warn(reporter.lang('downloadHTTPWithoutCommit', ref.repository));
          return ref;
        }
      }

      return ref;
    });

    function secureGitUrl(_x3, _x4, _x5) {
      return _ref3.apply(this, arguments);
    }

    return secureGitUrl;
  }();

  /**
   * Archive a repo to destination
   */

  Git.prototype.archive = function archive(dest) {
    if (this.supportsArchive) {
      return this._archiveViaRemoteArchive(dest);
    } else {
      return this._archiveViaLocalFetched(dest);
    }
  };

  Git.prototype._archiveViaRemoteArchive = function () {
    var _ref4 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (dest) {
      var hashStream = new (_crypto || _load_crypto()).HashStream();
      yield (0, (_gitSpawn || _load_gitSpawn()).spawn)(['archive', `--remote=${this.gitUrl.repository}`, this.ref], {
        process(proc, resolve, reject, done) {
          var writeStream = (0, (_fs || _load_fs()).createWriteStream)(dest);
          proc.on('error', reject);
          writeStream.on('error', reject);
          writeStream.on('end', done);
          writeStream.on('open', function () {
            proc.stdout.pipe(hashStream).pipe(writeStream);
          });
          writeStream.once('finish', done);
        }
      });
      return hashStream.getHash();
    });

    function _archiveViaRemoteArchive(_x6) {
      return _ref4.apply(this, arguments);
    }

    return _archiveViaRemoteArchive;
  }();

  Git.prototype._archiveViaLocalFetched = function () {
    var _ref5 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (dest) {
      var hashStream = new (_crypto || _load_crypto()).HashStream();
      yield (0, (_gitSpawn || _load_gitSpawn()).spawn)(['archive', this.hash], {
        cwd: this.cwd,
        process(proc, resolve, reject, done) {
          var writeStream = (0, (_fs || _load_fs()).createWriteStream)(dest);
          proc.on('error', reject);
          writeStream.on('error', reject);
          writeStream.on('open', function () {
            proc.stdout.pipe(hashStream).pipe(writeStream);
          });
          writeStream.once('finish', done);
        }
      });
      return hashStream.getHash();
    });

    function _archiveViaLocalFetched(_x7) {
      return _ref5.apply(this, arguments);
    }

    return _archiveViaLocalFetched;
  }();

  /**
   * Clone a repo to the input `dest`. Use `git archive` if it's available, otherwise fall
   * back to `git clone`.
   */

  Git.prototype.clone = function clone(dest) {
    if (this.supportsArchive) {
      return this._cloneViaRemoteArchive(dest);
    } else {
      return this._cloneViaLocalFetched(dest);
    }
  };

  Git.prototype._cloneViaRemoteArchive = function () {
    var _ref6 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (dest) {
      yield (0, (_gitSpawn || _load_gitSpawn()).spawn)(['archive', `--remote=${this.gitUrl.repository}`, this.ref], {
        process(proc, update, reject, done) {
          var extractor = (_tarFs || _load_tarFs()).default.extract(dest, {
            dmode: 0o555, // all dirs should be readable
            fmode: 0o444 // all files should be readable
          });
          extractor.on('error', reject);
          extractor.on('finish', done);

          proc.stdout.pipe(extractor);
          proc.on('error', reject);
        }
      });
    });

    function _cloneViaRemoteArchive(_x8) {
      return _ref6.apply(this, arguments);
    }

    return _cloneViaRemoteArchive;
  }();

  Git.prototype._cloneViaLocalFetched = function () {
    var _ref7 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (dest) {
      yield (0, (_gitSpawn || _load_gitSpawn()).spawn)(['archive', this.hash], {
        cwd: this.cwd,
        process(proc, resolve, reject, done) {
          var extractor = (_tarFs || _load_tarFs()).default.extract(dest, {
            dmode: 0o555, // all dirs should be readable
            fmode: 0o444 // all files should be readable
          });

          extractor.on('error', reject);
          extractor.on('finish', done);

          proc.stdout.pipe(extractor);
        }
      });
    });

    function _cloneViaLocalFetched(_x9) {
      return _ref7.apply(this, arguments);
    }

    return _cloneViaLocalFetched;
  }();

  /**
   * Clone this repo.
   */

  Git.prototype.fetch = function fetch() {
    var _this = this;

    var gitUrl = this.gitUrl,
        cwd = this.cwd;


    return (_fs2 || _load_fs2()).lockQueue.push(gitUrl.repository, (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* () {
      if (yield (_fs2 || _load_fs2()).exists(cwd)) {
        yield (0, (_gitSpawn || _load_gitSpawn()).spawn)(['fetch', '--tags'], { cwd });
        yield (0, (_gitSpawn || _load_gitSpawn()).spawn)(['pull'], { cwd });
      } else {
        yield (0, (_gitSpawn || _load_gitSpawn()).spawn)(['clone', gitUrl.repository, cwd]);
      }

      _this.fetched = true;
    }));
  };

  /**
   * Fetch the file by cloning the repo and reading it.
   */

  Git.prototype.getFile = function getFile(filename) {
    if (this.supportsArchive) {
      return this._getFileFromArchive(filename);
    } else {
      return this._getFileFromClone(filename);
    }
  };

  Git.prototype._getFileFromArchive = function () {
    var _ref9 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (filename) {
      try {
        return yield (0, (_gitSpawn || _load_gitSpawn()).spawn)(['archive', `--remote=${this.gitUrl.repository}`, this.ref, filename], {
          process(proc, update, reject, done) {
            var parser = (_tarStream || _load_tarStream()).default.extract();

            parser.on('error', reject);
            parser.on('finish', done);

            parser.on('entry', function (header, stream, next) {
              var decoder = new (_string_decoder || _load_string_decoder()).StringDecoder('utf8');
              var fileContent = '';

              stream.on('data', function (buffer) {
                fileContent += decoder.write(buffer);
              });
              stream.on('end', function () {
                var remaining = decoder.end();
                update(fileContent + remaining);
                next();
              });
              stream.resume();
            });

            proc.stdout.pipe(parser);
          }
        });
      } catch (err) {
        if (err.message.indexOf('did not match any files') >= 0) {
          return false;
        } else {
          throw err;
        }
      }
    });

    function _getFileFromArchive(_x10) {
      return _ref9.apply(this, arguments);
    }

    return _getFileFromArchive;
  }();

  Git.prototype._getFileFromClone = function () {
    var _ref10 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (filename) {
      (0, (_invariant || _load_invariant()).default)(this.fetched, 'Repo not fetched');

      try {
        return yield (0, (_gitSpawn || _load_gitSpawn()).spawn)(['show', `${this.hash}:${filename}`], {
          cwd: this.cwd
        });
      } catch (err) {
        handleSpawnError(err);
        // file doesn't exist
        return false;
      }
    });

    function _getFileFromClone(_x11) {
      return _ref10.apply(this, arguments);
    }

    return _getFileFromClone;
  }();

  /**
   * Initialize the repo, find a secure url to use and
   * set the ref to match an input `target`.
   */


  Git.prototype.init = function () {
    var _ref11 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* () {
      this.gitUrl = yield Git.secureGitUrl(this.gitUrl, this.hash, this.reporter);

      yield this.setRefRemote();

      // check capabilities
      if (this.ref !== '' && (yield Git.hasArchiveCapability(this.gitUrl))) {
        this.supportsArchive = true;
      } else {
        yield this.fetch();
      }

      return this.hash;
    });

    function init() {
      return _ref11.apply(this, arguments);
    }

    return init;
  }();

  Git.prototype.setRefRemote = function () {
    var _ref12 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* () {
      var isLocal = this.gitUrl.protocol === FILE_PROTOCOL;
      var stdout = void 0;

      if (isLocal) {
        stdout = yield (0, (_gitSpawn || _load_gitSpawn()).spawn)(['show-ref', '--tags', '--heads'], { cwd: this.gitUrl.repository });
      } else {
        stdout = yield (0, (_gitSpawn || _load_gitSpawn()).spawn)(['ls-remote', '--tags', '--heads', this.gitUrl.repository]);
      }

      var refs = (0, (_gitRefResolver || _load_gitRefResolver()).parseRefs)(stdout);
      return this.setRef(refs);
    });

    function setRefRemote() {
      return _ref12.apply(this, arguments);
    }

    return setRefRemote;
  }();

  Git.prototype.setRefHosted = function setRefHosted(hostedRefsList) {
    var refs = (0, (_gitRefResolver || _load_gitRefResolver()).parseRefs)(hostedRefsList);
    return this.setRef(refs);
  };

  /**
   * Resolves the default branch of a remote repository (not always "master")
   */

  Git.prototype.resolveDefaultBranch = function () {
    var _ref13 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* () {
      var isLocal = this.gitUrl.protocol === FILE_PROTOCOL;

      try {
        var stdout = void 0;
        if (isLocal) {
          stdout = yield (0, (_gitSpawn || _load_gitSpawn()).spawn)(['show-ref', 'HEAD'], { cwd: this.gitUrl.repository });
          var refs = (0, (_gitRefResolver || _load_gitRefResolver()).parseRefs)(stdout);
          var sha = refs.values().next().value;
          if (sha) {
            return { sha, ref: undefined };
          } else {
            throw new Error('Unable to find SHA for git HEAD');
          }
        } else {
          stdout = yield (0, (_gitSpawn || _load_gitSpawn()).spawn)(['ls-remote', '--symref', this.gitUrl.repository, 'HEAD']);
          var lines = stdout.split('\n').filter(validRef);

          var _lines$0$split = lines[0].split(/\s+/),
              ref = _lines$0$split[1];

          var _lines$1$split = lines[1].split(/\s+/),
              _sha = _lines$1$split[0];

          return { sha: _sha, ref };
        }
      } catch (err) {
        handleSpawnError(err);
        // older versions of git don't support "--symref"
        var _stdout = yield (0, (_gitSpawn || _load_gitSpawn()).spawn)(['ls-remote', this.gitUrl.repository, 'HEAD']);
        var _lines = _stdout.split('\n').filter(validRef);

        var _lines$0$split2 = _lines[0].split(/\s+/),
            _sha2 = _lines$0$split2[0];

        return { sha: _sha2, ref: undefined };
      }
    });

    function resolveDefaultBranch() {
      return _ref13.apply(this, arguments);
    }

    return resolveDefaultBranch;
  }();

  /**
   * Resolve a git commit to it's 40-chars format and ensure it exists in the repository
   * We need to use the 40-chars format to avoid multiple folders in the cache
   */

  Git.prototype.resolveCommit = function () {
    var _ref14 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (shaToResolve) {
      try {
        yield this.fetch();
        var revListArgs = ['rev-list', '-n', '1', '--no-abbrev-commit', '--format=oneline', shaToResolve];
        var stdout = yield (0, (_gitSpawn || _load_gitSpawn()).spawn)(revListArgs, { cwd: this.cwd });

        var _stdout$split = stdout.split(/\s+/),
            sha = _stdout$split[0];

        return { sha, ref: undefined };
      } catch (err) {
        handleSpawnError(err);
        // assuming commit not found, let's try something else
        return null;
      }
    });

    function resolveCommit(_x12) {
      return _ref14.apply(this, arguments);
    }

    return resolveCommit;
  }();

  /**
   * Resolves the input hash / ref / semver range to a valid commit sha
   * If possible also resolves the sha to a valid ref in order to use "git archive"
   */

  Git.prototype.setRef = function () {
    var _ref15 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (refs) {
      // get commit ref
      var version = this.hash;


      var resolvedResult = yield (0, (_gitRefResolver || _load_gitRefResolver()).resolveVersion)({
        config: this.config,
        git: this,
        version,
        refs
      });
      if (!resolvedResult) {
        throw new (_errors || _load_errors()).MessageError(this.reporter.lang('couldntFindMatch', version, (0, (_from || _load_from()).default)(refs.keys()).join(','), this.gitUrl.repository));
      }

      this.hash = resolvedResult.sha;
      this.ref = resolvedResult.ref || '';
      return this.hash;
    });

    function setRef(_x13) {
      return _ref15.apply(this, arguments);
    }

    return setRef;
  }();

  return Git;
}();

exports.default = Git;

/***/ 
