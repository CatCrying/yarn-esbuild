// yarn@1.22.22 lib/cli.js - webpack module 938

"use strict";
var __webpack_exports__ = exports;
var __webpack_require__ = require("../runtime.js");

/* harmony export (immutable) */ __webpack_exports__["a"] = first;
/* harmony import */ var __WEBPACK_IMPORTED_MODULE_0__util_EmptyError__ = require("./142.js");
/* harmony import */ var __WEBPACK_IMPORTED_MODULE_1__filter__ = require("./136.js");
/* harmony import */ var __WEBPACK_IMPORTED_MODULE_2__take__ = require("./260.js");
/* harmony import */ var __WEBPACK_IMPORTED_MODULE_3__defaultIfEmpty__ = require("./135.js");
/* harmony import */ var __WEBPACK_IMPORTED_MODULE_4__throwIfEmpty__ = require("./179.js");
/* harmony import */ var __WEBPACK_IMPORTED_MODULE_5__util_identity__ = require("./113.js");
/** PURE_IMPORTS_START _util_EmptyError,_filter,_take,_defaultIfEmpty,_throwIfEmpty,_util_identity PURE_IMPORTS_END */






function first(predicate, defaultValue) {
    var hasDefaultValue = arguments.length >= 2;
    return function (source) { return source.pipe(predicate ? __webpack_require__.i(__WEBPACK_IMPORTED_MODULE_1__filter__["a" /* filter */])(function (v, i) { return predicate(v, i, source); }) : __WEBPACK_IMPORTED_MODULE_5__util_identity__["a" /* identity */], __webpack_require__.i(__WEBPACK_IMPORTED_MODULE_2__take__["a" /* take */])(1), hasDefaultValue ? __webpack_require__.i(__WEBPACK_IMPORTED_MODULE_3__defaultIfEmpty__["a" /* defaultIfEmpty */])(defaultValue) : __webpack_require__.i(__WEBPACK_IMPORTED_MODULE_4__throwIfEmpty__["a" /* throwIfEmpty */])(function () { return new __WEBPACK_IMPORTED_MODULE_0__util_EmptyError__["a" /* EmptyError */](); })); };
}
//# sourceMappingURL=first.js.map


/***/ 
