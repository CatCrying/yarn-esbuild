# yarn 1.22.22 - local rebuild (rolldown)

This package is a locally rebuilt copy of Yarn Classic 1.22.22 (BSD-2-Clause, see LICENSE),
bundled from the extracted sources with rolldown + terser (minified). It is not an official Yarn release.

Changes from the official package:
- added command: `yarn dlx <package[@version]> [binary] [...args]` runs a package binary
  without adding it to the project (uses the global folder as its cache)
- removed commands: access, login, logout, owner, publish, tag, team (they print a removal
  message and exit 1), and OTP support including the --otp option
- Corepack support is removed (no packageManager check, no preinstall hook)
- optional dependencies built for another platform (os/cpu/libc) are not downloaded
- url.parse() goes through a shim, so Node does not print its DEP0169 deprecation warning

`yarn --version` still prints 1.22.22: the version comes from the inlined upstream manifest.
To install this next to a real yarn, rename the package (and/or its version) in package.json.
