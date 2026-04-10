const crypto = require('crypto');

class CryptoService {
  /**
   * Calculates the raw SHA-256 fingerprint mappings for immutable file blob chunks.
   * This is utilized as the canonical certHash stored on the Smart Contract.
   * @param {Buffer} buffer - File buffer
   * @returns {String} Hex padded string format to bind cleanly with Solidity's `bytes32`. 
   */
  static hashBuffer(buffer) {
    const hash = crypto.createHash('sha256');
    hash.update(buffer);
    return '0x' + hash.digest('hex');
  }
}

module.exports = CryptoService;
