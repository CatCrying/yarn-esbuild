// yarn@1.22.22 lib/cli.js - webpack module 76

module.exports = function (exec) {
  try {
    return !!exec();
  } catch (e) {
    return true;
  }
};


/***/ 
