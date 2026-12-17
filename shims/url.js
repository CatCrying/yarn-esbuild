'use strict';

/**
 * Node's "url" module as the bundled code sees it (scripts/extract.mjs points every require("url") here).
 *
 * Everything is Node's own except four functions: parse(), resolve(), resolveObject() and format().
 * On Node 24 these report DEP0169 for every program that is not installed under node_modules, and yarn and
 * the libraries inside its bundle (request, tough-cookie, ...) call them all over the place. The warning
 * comes from one internal function, Node's flagged `urlParse` wrapper:
 *
 *     function urlParse(url, parseQueryString, slashesDenoteHost) {
 *       if (url instanceof Url) return url;
 *       const urlObject = new Url();
 *       urlObject.parse(url, parseQueryString, slashesDenoteHost);
 *       return urlObject;
 *     }
 *
 * parse() is that wrapper, and resolve(), resolveObject() and format(<string>) call it internally. The
 * parser itself (the Url class: Url#parse, Url#resolveObject, Url#format) raises nothing. Each function
 * below is Node's own definition with the wrapper replaced by the three lines above, so every result comes
 * from the same parser. Nothing is hidden: no warning is intercepted and every other deprecation still
 * reaches the user.
 *
 * What this does NOT do is move yarn to the WHATWG URL API: the legacy parser is still the one in use.
 * Yarn needs it for forms WHATWG rejects (git@host:user/repo.git, relative paths, file: shorthands) and
 * the libraries depend on its output shape. scripts/test-url-shim.mjs checks that this stays equivalent.
 *
 * Not covered: the instance method Url#resolve(), which also calls the wrapper. Nothing in the bundle
 * uses it (a test run with --trace-deprecation shows no DEP0169 from yarn's commands).
 */
var url = require('url');

function urlParse(urlString, parseQueryString, slashesDenoteHost) {
  if (urlString instanceof url.Url) return urlString;
  var parsed = new url.Url();
  parsed.parse(urlString, parseQueryString, slashesDenoteHost);
  return parsed;
}

// Node: urlParse(source, false, true).resolve(relative)  and  Url#resolve = this.resolveObject(urlParse(relative, false, true)).format()
function urlResolve(source, relative) {
  return urlParse(source, false, true).resolveObject(urlParse(relative, false, true)).format();
}

// Node: if (!source) return relative; return urlParse(source, false, true).resolveObject(relative);
function urlResolveObject(source, relative) {
  if (!source) return relative;
  return urlParse(source, false, true).resolveObject(relative);
}

// Node: strings are parsed first, everything else is formatted as it is
function urlFormat(urlObject, options) {
  if (typeof urlObject === 'string') urlObject = urlParse(urlObject);
  return url.format(urlObject, options);
}

// a copy of Node's module (same property descriptors) with the four functions swapped
var shim = Object.defineProperties({}, Object.getOwnPropertyDescriptors(url));
var replaced = { parse: urlParse, resolve: urlResolve, resolveObject: urlResolveObject, format: urlFormat };
Object.keys(replaced).forEach(function (name) {
  Object.defineProperty(shim, name, { value: replaced[name], writable: true, enumerable: true, configurable: true });
});

module.exports = shim;
