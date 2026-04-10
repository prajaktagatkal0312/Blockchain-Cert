const express = require('express');
const router = express.Router();
const { verifyCertificate } = require('../controllers/verifyController');
const { verifyRateLimiter } = require('../middlewares/rateLimiter');
const upload = require('../middlewares/uploadMiddleware');

// Applies strict rate lifting explicit rule (10 per minute max limit payload mapped)
router.post('/', verifyRateLimiter, upload.single('pdfFile'), verifyCertificate);

module.exports = router;
