const express = require('express');
const router = express.Router();
const { loginUser, registerCollegeAdmin } = require('../controllers/authController');

router.post('/login', loginUser);
router.post('/register', registerCollegeAdmin);

module.exports = router;
