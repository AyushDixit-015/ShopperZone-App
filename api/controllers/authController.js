const User = require('../models/userModel');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const register = async (req, res) => {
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

    // Send registration confirmation email
    try {
      await transporter.sendMail({
        from: `"ShopperZone" <${process.env.EMAIL_USER}>`,
        to: result.email,
        subject: 'Welcome to ShopperZone!',
        html: `
          <h2>Welcome to ShopperZone!</h2>
          <p>Hi ${result.first_name},</p>
          <p>Thank you for registering with us. Your account has been created successfully.</p>
          <p><strong>Registered Email:</strong> ${result.email}</p>
          <br>
          <p>Regards,<br>Team ShopperZone</p>
        `,
      });
    } catch (mailErr) {
      console.error('Error sending registration email:', mailErr.message);
    }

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
};

const login = async (req, res) => {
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
};

module.exports = {
  register,
  login,
};