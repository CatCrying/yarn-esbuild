// yarn@1.22.22 lib/cli.js - webpack module 528

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});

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

var _hostedGitResolver;

function _load_hostedGitResolver() {
  return _hostedGitResolver = _interopRequireDefault(require("./99.js"));
}

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var GitLabResolver = function (_HostedGitResolver) {
  (0, (_inherits2 || _load_inherits()).default)(GitLabResolver, _HostedGitResolver);

  function GitLabResolver() {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, GitLabResolver);
    return (0, (_possibleConstructorReturn2 || _load_possibleConstructorReturn()).default)(this, _HostedGitResolver.apply(this, arguments));
  }

  GitLabResolver.getTarballUrl = function getTarballUrl(parts, hash) {
    return `https://${this.hostname}/${parts.user}/${parts.repo}/repository/archive.tar.gz?ref=${hash}`;
  };

  GitLabResolver.getGitHTTPBaseUrl = function getGitHTTPBaseUrl(parts) {
    return `https://${this.hostname}/${parts.user}/${parts.repo}`;
  };

  GitLabResolver.getGitHTTPUrl = function getGitHTTPUrl(parts) {
    return `${GitLabResolver.getGitHTTPBaseUrl(parts)}.git`;
  };

  GitLabResolver.getGitSSHUrl = function getGitSSHUrl(parts) {
    return `git+ssh://git@${this.hostname}/${parts.user}/${parts.repo}.git` + `${parts.hash ? '#' + decodeURIComponent(parts.hash) : ''}`;
  };

  GitLabResolver.getHTTPFileUrl = function getHTTPFileUrl(parts, filename, commit) {
    return `https://${this.hostname}/${parts.user}/${parts.repo}/raw/${commit}/${filename}`;
  };

  return GitLabResolver;
}((_hostedGitResolver || _load_hostedGitResolver()).default);

GitLabResolver.hostname = 'gitlab.com';
GitLabResolver.protocol = 'gitlab';
exports.default = GitLabResolver;

/***/ 
