// Stand-in for Node's `crypto` in the browser bundles (wired up in gruntfile.js).
// Encryptor only needs createHash, getHashes and randomBytes. Browserify's
// default shim, crypto-browserify, also bundles elliptic, bn.js,
// Diffie-Hellman and signing code that exceljs never calls.
const createHash = require('create-hash');

// What create-hash implements (md5.js, ripemd160, sha.js).
const HASHES = ['md5', 'rmd160', 'ripemd160', 'sha1', 'sha224', 'sha256', 'sha384', 'sha512'];

// crypto.getRandomValues fills at most 65536 bytes per call.
const MAX_RANDOM_BYTES = 65536;

module.exports = {
  createHash,
  getHashes() {
    return HASHES.slice();
  },
  randomBytes(size) {
    const bytes = Buffer.alloc(size);
    for (let offset = 0; offset < size; offset += MAX_RANDOM_BYTES) {
      globalThis.crypto.getRandomValues(bytes.subarray(offset, Math.min(size, offset + MAX_RANDOM_BYTES)));
    }
    return bytes;
  },
};
