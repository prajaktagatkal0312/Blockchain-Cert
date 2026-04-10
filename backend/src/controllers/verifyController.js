const EthersService = require('../config/ethers');
const CryptoService = require('../services/cryptoService');
const VerificationLog = require('../models/VerificationLog');
const Certificate = require('../models/Certificate');

/**
 * @route POST /api/verify
 * @access Public
 */
const verifyCertificate = async (req, res, next) => {
  try {
    const { certId: bodyCertId } = req.body;
    const file = req.file; // From multer upload middleware

    console.log(`[Verify Controller] Request received - certId: ${bodyCertId || 'none'}, file: ${file ? file.originalname : 'none'}`);

    if (!bodyCertId && !file) {
      res.status(400);
      throw new Error("Must provide either a specific certId or securely upload a PDF to initiate verification.");
    }

    // Attempt to extract certId
    let certId = bodyCertId;
    let fileHash = null;

    if (file) {
      fileHash = CryptoService.hashBuffer(file.buffer);
      // NOTE: In a production DApp, if ONLY the PDF is uploaded, we would parse the embedded QR Code
      // from the PDF mapping using a canvas/jsqr library to extract `certId`.
      // For this implementation, we map `certId` from the filename or assume it's passed alongside the document 
      // if QR extraction isn't natively bound.
      if (!certId) {
        // Fallback: If no certId is provided in form-data, we query Mongo by extracting metadata or 
        // the client must provide both.
        return res.status(400).json({
           success: false,
           status: "NOT_FOUND",
           message: "To verify via PDF natively, please provide the certId alongside the file, or use the direct QR Code URL."
        });
      }
    }

    // 1. Fetch from Smart Contract via generic call
    const contract = EthersService.getContract();
    console.log(`[Smart Contract] Initiating verification sweep for CertId: ${certId}`);
    
    let certDataOnChain, isValidOnChain;
    
    try {
      // Call view function
      const result = await contract.verifyCertificate.staticCall(certId);
      certDataOnChain = result[0];
      isValidOnChain = result[1];
    } catch (err) {
      // Typically reverts precisely if mapping structure doesn't exist
      await logVerificationAttempt(certId, req, "NOT_FOUND");
      return res.status(200).json({ status: "NOT_FOUND", timestamp: new Date() });
    }

    // Check Revocation mapping dynamically
    if (certDataOnChain.isRevoked) {
      await logVerificationAttempt(certId, req, "REVOKED");
      return res.status(200).json({ 
          status: "REVOKED", 
          reason: certDataOnChain.revocationReason,
          timestamp: new Date() 
      });
    }

    // Look up generalized metadata from Mongo using the index
    const certDb = await Certificate.findOne({ certId }).populate('issuerCollege', 'name address');

    // Tampering Verification Check if a PDF blob is specifically provided for exact fingerprinting
    if (fileHash) {
       // Check if the uploaded file's hash matches the canonical hash mapped on mapping setup
       if (fileHash !== certDataOnChain.certHash) {
           await logVerificationAttempt(certId, req, "TAMPERED");
           return res.status(200).json({ status: "TAMPERED", timestamp: new Date() });
       }
    }

    // Successfully Verified Path
    await logVerificationAttempt(certId, req, "VERIFIED");
    
    res.status(200).json({
        status: "VERIFIED",
        certData: {
            certId: certDataOnChain.certificateId,
            studentName: certDb ? certDb.studentName : 'Unknown',
            degree: certDb ? certDb.degree : 'Unknown',
            college: certDb && certDb.issuerCollege ? certDb.issuerCollege.name : 'Unknown College',
            issueDate: new Date(Number(certDataOnChain.issueDate) * 1000),
            ipfsLink: `https://gateway.pinata.cloud/ipfs/${certDataOnChain.ipfsHash}`
        },
        timestamp: new Date()
    });

  } catch (err) {
    next(err);
  }
};

/**
 * Helper strictly designed to log verification requests mapped asynchronously
 */
async function logVerificationAttempt(certId, req, result) {
    try {
        const certDb = await Certificate.findOne({ certId });
        await VerificationLog.create({
            certId: certDb ? certDb._id : null,
            verifierIp: req.ip || req.connection.remoteAddress || 'Hidden', // Anonymized Map
            verifierRole: req.user ? req.user.role : 'Public',
            result,
            userAgent: req.headers['user-agent']
        });
    } catch (e) {
        console.error("Failed to commit Verification log purely async:", e);
    }
}

module.exports = { verifyCertificate };
