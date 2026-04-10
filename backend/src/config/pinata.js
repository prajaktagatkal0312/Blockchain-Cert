const axios = require('axios');
const FormData = require('form-data');

const PINATA_API_URL = "https://api.pinata.cloud";

class PinataService {
  /**
   * Uploads a file buffer to Pinata IPFS
   * @param {Buffer} fileBuffer - The buffer of the uploaded PDF file
   * @param {String} originalname - The original file name
   * @returns {String} IpfsHash returns the CID pointing to the IPFS file
   */
  static async uploadFileToIPFS(fileBuffer, originalname) {
    if (!process.env.PINATA_API_KEY || !process.env.PINATA_SECRET_API_KEY) {
      throw new Error("Pinata API keys are missing from environment variables");
    }

    const data = new FormData();
    data.append('file', fileBuffer, { filename: originalname || 'certificate.pdf' });
    
    // Optional metadata that Pinata uses on their dashboard
    data.append('pinataMetadata', JSON.stringify({
      name: originalname || 'Academic_Certificate_PDF',
    }));
    
    try {
      const response = await axios.post(`${PINATA_API_URL}/pinning/pinFileToIPFS`, data, {
        headers: {
          'Content-Type': `multipart/form-data; boundary=${data.getBoundary()}`,
          pinata_api_key: process.env.PINATA_API_KEY,
          pinata_secret_api_key: process.env.PINATA_SECRET_API_KEY
        }
      });
      return response.data.IpfsHash;
    } catch (error) {
      console.error("Pinata Upload Error:", error.response ? error.response.data : error.message);
      throw new Error("Failed to upload file to IPFS via Pinata");
    }
  }
}

module.exports = PinataService;
