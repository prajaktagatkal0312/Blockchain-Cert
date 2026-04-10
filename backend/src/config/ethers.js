const { ethers } = require('ethers');

// Minimal ABI required for the Node.js backend. 
// Uses the updated `issueCertificate` signature matching our system architecture requirements.
const CertificateRegistryABI = [
  "event CertificateIssued(bytes32 indexed certificateId, address indexed studentAddress, address indexed issuerAddress)",
  "event CertificateRevoked(bytes32 indexed certificateId, string reason)",
  "function issueCertificate(bytes32 certId, address studentAddress, string calldata ipfsHash, bytes32 certHash) external",
  "function revokeCertificate(bytes32 certId, string calldata reason) external",
  "function verifyCertificate(bytes32 certId) external returns (tuple(bytes32 certificateId, address studentAddress, string ipfsHash, bytes32 certHash, address issuerAddress, uint256 issueDate, bool isRevoked, string revocationReason) cert, bool isValid)",
  "function getCertsByStudent(address studentAddress) external view returns (bytes32[] memory)"
];

class EthersService {
  constructor() {
    this.provider = null;
    this.wallet = null;
    this.contract = null;
    this.initialized = false;
  }

  init() {
    if (this.initialized) return;
    
    const { RPC_URL, PRIVATE_KEY, CONTRACT_ADDRESS } = process.env;
    if (!RPC_URL || !PRIVATE_KEY || !CONTRACT_ADDRESS) {
       console.warn("Ethers Setup: Missing configuration in .env. Contract write operations will fail.");
       return;
    }

    try {
      // Connect to Sepolia (or whichever RPC is configured) using ethers v6 syntax
      this.provider = new ethers.JsonRpcProvider(RPC_URL);
      this.wallet = new ethers.Wallet(PRIVATE_KEY, this.provider);
      this.contract = new ethers.Contract(CONTRACT_ADDRESS, CertificateRegistryABI, this.wallet);
      this.initialized = true;
      console.log("✅ EthersJS service strictly initialized");
    } catch (error) {
       console.error("❌ Ethers setup failed:", error);
    }
  }

  getContract() {
    if (!this.initialized) this.init();
    if (!this.contract) throw new Error("Ethers smart contract instance is not available. Please verify your .env configuration.");
    return this.contract;
  }
}

// Export singleton instance
module.exports = new EthersService();
