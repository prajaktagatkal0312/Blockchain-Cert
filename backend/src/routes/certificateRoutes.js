const express = require('express');
const router = express.Router();
const { issueCertificate, revokeCertificate, getCertificateDetails, getCollegeCertificates } = require('../controllers/certificateController');
const { protect, authorize } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

// College Admin protected issuance endpoint (accepts multipart)
router.post('/issue', protect, authorize('college'), upload.single('pdfFile'), issueCertificate);

// College Admin protected dashboard fetch
router.get('/college', protect, authorize('college'), getCollegeCertificates);

// College Admin protected revocation mapping explicitly
router.post('/revoke/:certId', protect, authorize('college'), revokeCertificate);

// Public or Student endpoints
router.get('/:certId', getCertificateDetails);

module.exports = router;
