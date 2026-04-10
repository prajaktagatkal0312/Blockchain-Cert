const Certificate = require('../models/Certificate');

/**
 * @route GET /api/student/certificates
 * @access Private/Student
 */
const getStudentCertificates = async (req, res, next) => {
  try {
    // Return exclusively certificates dynamically linked to this exact student User ObjectId
    const certificates = await Certificate.find({ studentUser: req.user._id })
                                        .populate('issuerCollege', 'name universityRegNo')
                                        .sort({ createdAt: -1 });
    
    if (!certificates) {
      return res.status(404).json({ success: false, message: "No dynamically linked certificates found."});
    }

    // Process output mapped safely
    const formattedMap = certificates.map(cert => ({
        certId: cert.certId,
        degree: cert.degree,
        issueDate: cert.issueDate,
        college: cert.issuerCollege ? cert.issuerCollege.name : 'Unknown',
        status: cert.status,
        txHash: cert.txHash,
        ipfsLink: `https://gateway.pinata.cloud/ipfs/${cert.ipfsHash}`,
        qrCodeUrl: `${process.env.FRONTEND_URL}/verify/${cert.certId}`
    }));

    res.json({ success: true, count: formattedMap.length, data: formattedMap });

  } catch (err) {
    next(err);
  }
};

module.exports = { getStudentCertificates };
