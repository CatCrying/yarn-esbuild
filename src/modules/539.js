// yarn@1.22.22 lib/cli.js - webpack module 539

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.LogicalDependencyTree = undefined;

var _classCallCheck2;

function _load_classCallCheck() {
  return _classCallCheck2 = _interopRequireDefault(require("./3.js"));
}

var _npmLogicalTree;

function _load_npmLogicalTree() {
  return _npmLogicalTree = _interopRequireDefault(require("./838.js"));
}

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

var LogicalDependencyTree = exports.LogicalDependencyTree = function () {
  function LogicalDependencyTree(packageJson, packageLock) {
    (0, (_classCallCheck2 || _load_classCallCheck()).default)(this, LogicalDependencyTree);

    this.tree = (0, (_npmLogicalTree || _load_npmLogicalTree()).default)(JSON.parse(packageJson), JSON.parse(packageLock));
  }

  LogicalDependencyTree.prototype._findNode = function _findNode(name, parentNames) {
    var parentTree = parentNames ? parentNames.reduce(function (node, ancestor) {
      var ancestorNode = node.dependencies.get(ancestor);
      return ancestorNode;
    }, this.tree) : this.tree;
    var node = parentTree.dependencies.get(name);
    return node;
  };

  LogicalDependencyTree.prototype.getFixedVersionPattern = function getFixedVersionPattern(name, parentNames) {
    var node = this._findNode(name, parentNames);
    var version = node.version;
    return `${node.name}@${version}`;
  };

  return LogicalDependencyTree;
}();

/***/ 
