
const express = require('express');
const router = express.Router();
const User = require('../models/userModel');
const jwt = require('jsonwebtoken');

router.post('/new', async (req, res) => {
  const { first_name, last_name, email, password, mobile, address } = req.body;

  try {
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        message: 'You are already registered',
      });
    }

    const newUser = new User({
      first_name,
      last_name,
      email,
      password,
      mobile,
      address,
    });

    const result = await newUser.save();

    res.status(201).json({
      message: 'Registration successful',
      user: {
        _id: result._id,
        first_name: result.first_name,
        last_name: result.last_name,
        email: result.email,
        mobile: result.mobile,
        address: result.address,
        role: result.role,
        orderCount: result.orderCount,
      },
    });
  } catch (err) {
    res.status(400).json({
      message: err.message,
    });
  }
});

// Login an existing user (POST /api/auth/login)
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password',
      });
    }

    const isPasswordCorrect = await user.comparePassword(password);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: 'Invalid email or password',
      });
    }

    const token = jwt.sign(
      {
        userId: user._id,
        first_name: user.first_name,
        last_name: user.last_name,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        _id: user._id,
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        mobile: user.mobile,
        address: user.address,
        role: user.role,
        orderCount: user.orderCount,
      },
    });
    
  } catch (err) {
    res.status(400).json({
      message: err.message,
    });
  }
});

module.exports = router;
