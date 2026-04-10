const express = require('express');
const router = express.Router();
const { getStudentCertificates } = require('../controllers/studentController');
const { protect, authorize } = require('../middlewares/authMiddleware');

// Dashboard endpoints expressly configured
router.get('/certificates', protect, authorize('student'), getStudentCertificates);

module.exports = router;
