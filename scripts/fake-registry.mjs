/**
 * fake-registry.mjs - a tiny npm registry on 127.0.0.1 for tests that must not depend on the network.
 *
 *   const registry = await startRegistry({ packages, versionEndpoint: true });
 *   registry.url          http://127.0.0.1:<port>/
 *   registry.requests     [{ kind: 'packument' | 'version' | 'tarball', name, version?, url }]
 *   await registry.close()
 *
 * It behaves like the real registry in the ways that matter here:
 *   - the packument yarn asks for lists os and cpu of every version but NOT libc (the abbreviated format),
 *   - GET /<name>/<version> returns the whole version document, libc included (set versionEndpoint: false
 *     to play a registry that does not have this endpoint),
 *   - dist has tarball, shasum (sha1) and integrity (sha512), tarballs are served as .tgz.
 *
 * packages: { '<name>': { '<version>': { ...package.json fields, files?: { 'path': 'content' } } } }
 */
import crypto from 'node:crypto';
import http from 'node:http';
import zlib from 'node:zlib';

/** a .tgz with package/<path> entries, written without any external tool */
function makeTarball(files) {
  const blocks = [];
  for (const [file, content] of Object.entries(files)) {
    const data = Buffer.isBuffer(content) ? content : Buffer.from(content);
    const header = Buffer.alloc(512);
    header.write(`package/${file}`, 0, 100, 'utf8');
    header.write('0000644\0', 100);
    header.write('0000000\0', 108);
    header.write('0000000\0', 116);
    header.write(`${data.length.toString(8).padStart(11, '0')}\0`, 124);
    header.write('00000000000\0', 136);
    header.write('        ', 148); // checksum field counts as spaces while summing
    header.write('0', 156);
    header.write('ustar\0', 257);
    header.write('00', 263);
    let sum = 0;
    for (const byte of header) sum += byte;
    header.write(`${sum.toString(8).padStart(6, '0')}\0 `, 148);
    blocks.push(header, data, Buffer.alloc((512 - (data.length % 512)) % 512));
  }
  blocks.push(Buffer.alloc(1024));
  return zlib.gzipSync(Buffer.concat(blocks));
}

export async function startRegistry({ packages, versionEndpoint = true }) {
  const requests = [];
  const store = new Map(); // name -> { versions: { v: { manifest, tarball, file } } }
  let base = '';

  for (const [name, versions] of Object.entries(packages)) {
    const entry = { versions: {} };
    for (const [version, definition] of Object.entries(versions)) {
      const { files = {}, ...fields } = definition;
      const manifest = { name, version, ...fields };
      const tarball = makeTarball({ 'package.json': JSON.stringify(manifest), 'index.js': `module.exports = ${JSON.stringify(`${name}@${version}`)};\n`, ...files });
      entry.versions[version] = {
        manifest,
        tarball,
        file: `${name.replace(/^@[^/]+\//, '')}-${version}.tgz`,
        shasum: crypto.createHash('sha1').update(tarball).digest('hex'),
        integrity: `sha512-${crypto.createHash('sha512').update(tarball).digest('base64')}`,
      };
    }
    store.set(name, entry);
  }

  const versionDocument = (name, version, { abbreviated }) => {
    const item = store.get(name).versions[version];
    const document = { ...item.manifest, dist: { tarball: `${base}${name}/-/${item.file}`, shasum: item.shasum, integrity: item.integrity } };
    if (abbreviated) delete document.libc; // the real abbreviated packument has os and cpu, but not libc
    return document;
  };

  const server = http.createServer((request, response) => {
    const path = decodeURIComponent(request.url.split('?')[0]).replace(/^\/+/, '');
    const send = (status, body, type = 'application/json') => {
      response.writeHead(status, { 'content-type': type });
      response.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
    };

    const tarballMatch = /^((?:@[^/]+\/)?[^/]+)\/-\/([^/]+\.tgz)$/.exec(path);
    if (tarballMatch) {
      const [, name, file] = tarballMatch;
      const item = store.has(name) && Object.values(store.get(name).versions).find((candidate) => candidate.file === file);
      requests.push({ kind: 'tarball', name, url: request.url });
      return item ? send(200, item.tarball, 'application/octet-stream') : send(404, { error: 'not found' });
    }

    if (store.has(path)) {
      requests.push({ kind: 'packument', name: path, url: request.url });
      const versions = Object.keys(store.get(path).versions);
      return send(200, {
        name: path,
        'dist-tags': { latest: versions[versions.length - 1] },
        versions: Object.fromEntries(versions.map((version) => [version, versionDocument(path, version, { abbreviated: true })])),
      });
    }

    const cut = path.lastIndexOf('/');
    const name = path.slice(0, cut);
    const version = path.slice(cut + 1);
    if (cut > 0 && store.has(name)) {
      requests.push({ kind: 'version', name, version, url: request.url });
      if (!versionEndpoint || !store.get(name).versions[version]) return send(404, { error: 'not found' });
      return send(200, versionDocument(name, version, { abbreviated: false }));
    }

    return send(404, { error: 'not found' });
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}/`;

  return {
    url: base,
    requests,
    tarballCount: () => requests.filter((r) => r.kind === 'tarball').length,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}
