const mongoose = require('mongoose');
const Certificate = require('../models/Certificate');
const User = require('../models/User');
const College = require('../models/College');
const PinataService = require('../config/pinata');
const EthersService = require('../config/ethers');
const PdfService = require('../services/pdfService');
const CryptoService = require('../services/cryptoService');
const crypto = require('crypto');
const { ethers } = require('ethers');

/**
 * @route POST /api/certificates/issue
 * @access Private/College
 */
const issueCertificate = async (req, res, next) => {
  try {
    const { studentName, rollNo, degree, cgpa, issueDate, studentWalletAddress } = req.body;
    
    // 1. Validate Input & File
    if (!req.file || !studentName || !rollNo || !degree || !cgpa || !issueDate) {
      res.status(400);
      throw new Error("Missing required form data or PDF document");
    }

    // Assign fallback dummy address if student wallet is not specified 
    const studentAddress = studentWalletAddress && ethers.isAddress(studentWalletAddress) 
                             ? studentWalletAddress 
                             : ethers.ZeroAddress; 
    
    // 2. Pre-generate deterministic unique mapped `certId`
    // This allows us to embed the verification URL into the PDF before uploading to IPFS.
    const certId = '0x' + crypto.randomBytes(32).toString('hex');

    // 3. Construct Verification URL specific to this DApp Frontend
    const verifyUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/verify/${certId}`;

    // 4. Transform Memory Buffer: Embed the visual QR Map into the exact PDF binary
    const modifiedPdfBuffer = await PdfService.embedQRCode(req.file.buffer, verifyUrl);

    // 5. Generate Immutable Fingerprint `certHash`
    // Requirement specifies: SHA-256 string payload map of (studentName+rollNo+degree+cgpa+issueDate)
    const payloadSignature = `${studentName}${rollNo}${degree}${cgpa}${issueDate}`;
    const certHash = CryptoService.hashBuffer(Buffer.from(payloadSignature, 'utf8'));

    // 6. Upload directly via Pinata Streams
    const ipfsFileName = `${rollNo}_${degree}_Certificate.pdf`;
    const ipfsHash = await PinataService.uploadFileToIPFS(modifiedPdfBuffer, ipfsFileName);

    // 7. Authorize & Execute Ethers v6 Smart Contract Wrapper
    const contract = EthersService.getContract();
    
    console.log(`[Smart Contract] Broadcasting tx to Issue CertId: ${certId}`);
    
    // contract.issueCertificate(bytes32 certId, address studentAddress, string calldata ipfsHash, bytes32 certHash)
    const tx = await contract.issueCertificate(
        certId,
        studentAddress, 
        ipfsHash, 
        certHash
    );
    
    // Wait for the EVM network to mine block
    const receipt = await tx.wait();

    console.log(`✅ On-chain Certificate Issued! certId: ${certId}`);

    // Look up issuer college map dynamically
    let issuerCollege = req.user.collegeId; 
    if (!issuerCollege) {
        // Fallback or explicit mapping depending on test data structures
        const collegeProfile = await College.findOne({ adminUser: req.user._id });
        issuerCollege = collegeProfile ? collegeProfile._id : null;
    }

    // Look up or auto-generate `studentUser` reference representation for Dashboard Views
    let studentUserRecord = await User.findOne({ name: studentName, role: 'student' });

    // 8. Commit successfully broadcasted payload onto MongoDB Map
    const certificateMap = await Certificate.create({
      certId,
      txHash: tx.hash,
      blockNumber: receipt.blockNumber,
      studentName,
      rollNo,
      degree,
      cgpa,
      issueDate: new Date(issueDate),
      ipfsHash,
      certHash,
      issuerCollege: issuerCollege || req.user._id, // Assumes the user is implicitly tied
      studentUser: studentUserRecord ? studentUserRecord._id : null,
      status: 'active'
    });

    // Output unified trace back to Frontend CTA Display
    res.status(201).json({
      success: true,
      message: "Certificate mapped natively on-chain and stored via Mongo",
      certId: certificateMap.certId,
      txHash: certificateMap.txHash,
      ipfsHash: certificateMap.ipfsHash
    });

  } catch (err) {
    if (err.reason || err.code === 'CALL_EXCEPTION') {
       console.error("Blockchain execution explicitly rejected condition parameter:", err.reason);
    }
    next(err);
  }
};

/**
 * @route POST /api/certificates/revoke/:certId
 * @access Private/College
 */
const revokeCertificate = async (req, res, next) => {
  try {
    const { certId } = req.params;
    const { reason } = req.body;

    if (!reason) {
      res.status(400);
      throw new Error("Must provide revocation reason statement");
    }

    const certificate = await Certificate.findOne({ certId });
    if (!certificate) {
      res.status(404);
      throw new Error("Target Certificate mapping not tracked in localized Mongo Map");
    }

    // Call Ethers Contract revocation workflow explicitly
    const contract = EthersService.getContract();
    console.log(`[Smart Contract] Broadcasting tx to Revoke CertId: ${certId}`);
    
    const tx = await contract.revokeCertificate(certId, reason);
    await tx.wait(); // Mine Tx
    
    // Reflect changes globally on MongoDB
    certificate.isRevoked = true;
    certificate.revocationReason = reason;
    certificate.revokedAt = new Date();
    certificate.status = 'revoked';
    
    await certificate.save();

    res.json({
        success: true,
        message: "Successfully recorded cryptographical revocation payload via transaction",
        txHash: tx.hash,
        certId
    });

  } catch (err) {
    next(err);
  }
};

/**
 * @route GET /api/certificates/:certId
 * @access Public / Authenticated Student
 */
const getCertificateDetails = async (req, res, next) => {
  try {
    const { certId } = req.params;
    
    // Look up localized metadata Map
    const certificate = await Certificate.findOne({ certId }).populate('issuerCollege', 'name universityRegNo');
    
    if (!certificate) {
      res.status(404);
      throw new Error("Certificate mapping not tracked cleanly natively");
    }
    
    res.json(certificate);
  } catch (err) {
    next(err);
  }
};

/**
 * @route GET /api/certificates/college
 * @access Private/College
 */
const getCollegeCertificates = async (req, res, next) => {
  try {
    let collegeId = req.user.collegeId;
    if (!collegeId) {
        const collegeProfile = await College.findOne({ adminUser: req.user._id });
        collegeId = collegeProfile ? collegeProfile._id : null;
    }

    if (!collegeId) {
        // If no explicit college mapping, return certs issued by this user
        const certificates = await Certificate.find({ issuerCollege: req.user._id }).sort({ createdAt: -1 });
        return res.json({ success: true, count: certificates.length, data: certificates });
    }

    const certificates = await Certificate.find({ issuerCollege: collegeId }).sort({ createdAt: -1 });
    res.json({ success: true, count: certificates.length, data: certificates });
  } catch (err) {
    next(err);
  }
};

module.exports = { issueCertificate, revokeCertificate, getCertificateDetails, getCollegeCertificates };
