// yarn@1.22.22 lib/cli.js - webpack module 538

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.parseRefs = exports.resolveVersion = exports.isCommitSha = undefined;

var _map;

function _load_map() {
  return _map = _interopRequireDefault(require("./42.js"));
}

var _asyncToGenerator2;

function _load_asyncToGenerator() {
  return _asyncToGenerator2 = _interopRequireDefault(require("./2.js"));
}

var _getIterator2;

function _load_getIterator() {
  return _getIterator2 = _interopRequireDefault(require("./4.js"));
}

var _promise;

function _load_promise() {
  return _promise = _interopRequireDefault(require("./7.js"));
}

var _misc;

function _load_misc() {
  return _misc = require("./28.js");
}

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var semver = require("./27.js");

var REF_PREFIX = 'refs/';
var REF_TAG_PREFIX = 'refs/tags/';
var REF_BRANCH_PREFIX = 'refs/heads/';
var REF_PR_PREFIX = 'refs/pull/';

// This regex is designed to match output from git of the style:
//   ebeb6eafceb61dd08441ffe086c77eb472842494  refs/tags/v0.21.0
// and extract the hash and ref name as capture groups
var GIT_REF_LINE_REGEXP = /^([a-fA-F0-9]+)\s+(refs\/(?:tags|heads|pull|remotes)\/.*)$/;

var COMMIT_SHA_REGEXP = /^[a-f0-9]{5,40}$/;
var REF_NAME_REGEXP = /^refs\/(tags|heads)\/(.+)$/;

var isCommitSha = exports.isCommitSha = function isCommitSha(target) {
  return COMMIT_SHA_REGEXP.test(target);
};

var tryVersionAsGitCommit = function tryVersionAsGitCommit(_ref) {
  var version = _ref.version,
      refs = _ref.refs,
      git = _ref.git;

  var lowercaseVersion = version.toLowerCase();
  if (!isCommitSha(lowercaseVersion)) {
    return (_promise || _load_promise()).default.resolve(null);
  }
  for (var _iterator = refs.entries(), _isArray = Array.isArray(_iterator), _i = 0, _iterator = _isArray ? _iterator : (0, (_getIterator2 || _load_getIterator()).default)(_iterator);;) {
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
    var _ref2 = _ref3[0];
    var _sha = _ref3[1];

    if (_sha.startsWith(lowercaseVersion)) {
      return (_promise || _load_promise()).default.resolve({ sha: _sha, ref: _ref2 });
    }
  }
  return git.resolveCommit(lowercaseVersion);
};

var tryEmptyVersionAsDefaultBranch = function tryEmptyVersionAsDefaultBranch(_ref5) {
  var version = _ref5.version,
      git = _ref5.git;
  return version.trim() === '' ? git.resolveDefaultBranch() : (_promise || _load_promise()).default.resolve(null);
};

var tryWildcardVersionAsDefaultBranch = function tryWildcardVersionAsDefaultBranch(_ref6) {
  var version = _ref6.version,
      git = _ref6.git;
  return version === '*' ? git.resolveDefaultBranch() : (_promise || _load_promise()).default.resolve(null);
};

var tryRef = function tryRef(refs, ref) {
  var sha = refs.get(ref);
  return sha ? { sha, ref } : null;
};

var tryVersionAsFullRef = function tryVersionAsFullRef(_ref7) {
  var version = _ref7.version,
      refs = _ref7.refs;
  return version.startsWith('refs/') ? tryRef(refs, version) : null;
};

var tryVersionAsTagName = function tryVersionAsTagName(_ref8) {
  var version = _ref8.version,
      refs = _ref8.refs;
  return tryRef(refs, `${REF_TAG_PREFIX}${version}`);
};

var tryVersionAsPullRequestNo = function tryVersionAsPullRequestNo(_ref9) {
  var version = _ref9.version,
      refs = _ref9.refs;
  return tryRef(refs, `${REF_PR_PREFIX}${version}`);
};

var tryVersionAsBranchName = function tryVersionAsBranchName(_ref10) {
  var version = _ref10.version,
      refs = _ref10.refs;
  return tryRef(refs, `${REF_BRANCH_PREFIX}${version}`);
};

var tryVersionAsDirectRef = function tryVersionAsDirectRef(_ref11) {
  var version = _ref11.version,
      refs = _ref11.refs;
  return tryRef(refs, `${REF_PREFIX}${version}`);
};

var computeSemverNames = function computeSemverNames(_ref12) {
  var config = _ref12.config,
      refs = _ref12.refs;

  var names = {
    tags: [],
    heads: []
  };
  for (var _iterator2 = refs.keys(), _isArray2 = Array.isArray(_iterator2), _i2 = 0, _iterator2 = _isArray2 ? _iterator2 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator2);;) {
    var _ref14;

    if (_isArray2) {
      if (_i2 >= _iterator2.length) break;
      _ref14 = _iterator2[_i2++];
    } else {
      _i2 = _iterator2.next();
      if (_i2.done) break;
      _ref14 = _i2.value;
    }

    var _ref13 = _ref14;

    var match = REF_NAME_REGEXP.exec(_ref13);
    if (!match) {
      continue;
    }
    var type = match[1],
        name = match[2];

    if (semver.valid(name, config.looseSemver)) {
      names[type].push(name);
    }
  }
  return names;
};

var findSemver = function findSemver(version, config, namesList) {
  return config.resolveConstraints(namesList, version);
};

var tryVersionAsTagSemver = function () {
  var _ref15 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (_ref16, names) {
    var version = _ref16.version,
        config = _ref16.config,
        refs = _ref16.refs;

    var result = yield findSemver(version.replace(/^semver:/, ''), config, names.tags);
    return result ? tryRef(refs, `${REF_TAG_PREFIX}${result}`) : null;
  });

  return function tryVersionAsTagSemver(_x, _x2) {
    return _ref15.apply(this, arguments);
  };
}();

var tryVersionAsBranchSemver = function () {
  var _ref17 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (_ref18, names) {
    var version = _ref18.version,
        config = _ref18.config,
        refs = _ref18.refs;

    var result = yield findSemver(version.replace(/^semver:/, ''), config, names.heads);
    return result ? tryRef(refs, `${REF_BRANCH_PREFIX}${result}`) : null;
  });

  return function tryVersionAsBranchSemver(_x3, _x4) {
    return _ref17.apply(this, arguments);
  };
}();

var tryVersionAsSemverRange = function () {
  var _ref19 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (options) {
    var names = computeSemverNames(options);
    return (yield tryVersionAsTagSemver(options, names)) || tryVersionAsBranchSemver(options, names);
  });

  return function tryVersionAsSemverRange(_x5) {
    return _ref19.apply(this, arguments);
  };
}();

var VERSION_RESOLUTION_STEPS = [tryEmptyVersionAsDefaultBranch, tryVersionAsGitCommit, tryVersionAsFullRef, tryVersionAsTagName, tryVersionAsPullRequestNo, tryVersionAsBranchName, tryVersionAsSemverRange, tryWildcardVersionAsDefaultBranch, tryVersionAsDirectRef];

/**
 * Resolve a git-url hash (version) to a git commit sha and branch/tag ref
 * Returns null if the version cannot be resolved to any commit
 */

var resolveVersion = exports.resolveVersion = function () {
  var _ref20 = (0, (_asyncToGenerator2 || _load_asyncToGenerator()).default)(function* (options) {
    for (var _iterator3 = VERSION_RESOLUTION_STEPS, _isArray3 = Array.isArray(_iterator3), _i3 = 0, _iterator3 = _isArray3 ? _iterator3 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator3);;) {
      var _ref21;

      if (_isArray3) {
        if (_i3 >= _iterator3.length) break;
        _ref21 = _iterator3[_i3++];
      } else {
        _i3 = _iterator3.next();
        if (_i3.done) break;
        _ref21 = _i3.value;
      }

      var testFunction = _ref21;

      var result = yield testFunction(options);
      if (result !== null) {
        return result;
      }
    }
    return null;
  });

  return function resolveVersion(_x6) {
    return _ref20.apply(this, arguments);
  };
}();

/**
 * Parse Git ref lines into hash of ref names to SHA hashes
 */

var parseRefs = exports.parseRefs = function parseRefs(stdout) {
  // store references
  var refs = new (_map || _load_map()).default();

  // line delimited
  var refLines = stdout.split('\n');

  for (var _iterator4 = refLines, _isArray4 = Array.isArray(_iterator4), _i4 = 0, _iterator4 = _isArray4 ? _iterator4 : (0, (_getIterator2 || _load_getIterator()).default)(_iterator4);;) {
    var _ref22;

    if (_isArray4) {
      if (_i4 >= _iterator4.length) break;
      _ref22 = _iterator4[_i4++];
    } else {
      _i4 = _iterator4.next();
      if (_i4.done) break;
      _ref22 = _i4.value;
    }

    var line = _ref22;

    var match = GIT_REF_LINE_REGEXP.exec(line);

    if (match) {
      var _sha2 = match[1],
          tagName = match[2];

      // As documented in gitrevisions:
      //   https://www.kernel.org/pub/software/scm/git/docs/gitrevisions.html#_specifying_revisions
      // "A suffix ^ followed by an empty brace pair means the object could be a tag,
      //   and dereference the tag recursively until a non-tag object is found."
      // In other words, the hash without ^{} is the hash of the tag,
      //   and the hash with ^{} is the hash of the commit at which the tag was made.

      var name = (0, (_misc || _load_misc()).removeSuffix)(tagName, '^{}');

      refs.set(name, _sha2);
    }
  }

  return refs;
};

/***/ 
