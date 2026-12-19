
const express = require('express');
const router = express.Router();
const User = require('../models/userModel');
const jwt = require('jsonwebtoken');

const { register, login, sendOtp } = require('../controllers/authController');

router.post('/new', register );
router.post('/login', login );
router.post('/send-otp', sendOtp);

module.exports = router;
