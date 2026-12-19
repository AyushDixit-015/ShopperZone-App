const User = require('../models/userModel');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const crypto = require('crypto');
const Otp = require('../models/otpModel');

const NAME_REGEX = /^[A-Za-z\s'-]{2,50}$/;
const MOBILE_REGEX = /^[6-9]\d{9}$/;

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const register = async (req, res) => {
  const { first_name, last_name, email, password, mobile, address, otp } = req.body;

  const trimmedFirst = String(first_name || '').trim();
  const trimmedLast = String(last_name || '').trim();
  const trimmedMobile = String(mobile || '').trim();

  if (!NAME_REGEX.test(trimmedFirst) || !NAME_REGEX.test(trimmedLast)) {
    return res.status(400).json({
      message:
        'First name and last name must contain only letters (2–50 characters).',
    });
  }

  if (!MOBILE_REGEX.test(trimmedMobile)) {
    return res.status(400).json({
      message: 'Please enter a valid 10-digit mobile number.',
    });
  }

  try {
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        message: 'You are already registered',
      });
    }

    if (!otp || !/^\d{6}$/.test(String(otp).trim())) {
      return res.status(400).json({ message: 'Please enter a valid 6-digit OTP.' });
    }

    const normalizedEmail = String(email || '').trim().toLowerCase();
    const otpRecord = await Otp.findOne({ email: normalizedEmail });
    if (!otpRecord) {
      return res.status(400).json({ message: 'OTP expired or not found. Please resend OTP.' });
    }

    const incomingHash = crypto
      .createHash('sha256')
      .update(String(otp).trim())
      .digest('hex');

    if (incomingHash !== otpRecord.otpHash) {
      return res.status(400).json({ message: 'Invalid OTP. Please try again.' });
    }

    await Otp.deleteMany({ email: normalizedEmail });

    const newUser = new User({
      first_name: trimmedFirst,
      last_name: trimmedLast,
      email,
      password,
      mobile: trimmedMobile,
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

const sendOtp = async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: 'You are already registered' });
    }

    const otp = crypto.randomInt(100000, 999999).toString();
    const otpHash = crypto.createHash('sha256').update(otp).digest('hex');

    await Otp.deleteMany({ email }); // purana OTP hata do
    await Otp.create({ email, otpHash });

    await transporter.sendMail({
      from: `"ShopperZone" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Your ShopperZone Verification OTP',
      html: `
        <div style="font-family:Arial,sans-serif;max-width:500px;margin:auto;color:#222;">
          <h2>Email Verification</h2>
          <p>Use this 6-digit OTP to complete your ShopperZone registration:</p>
          <h1 style="letter-spacing:6px;background:#f5f5f5;padding:12px;text-align:center;">${otp}</h1>
          <p>This OTP is valid for 10 minutes. Do not share it with anyone.</p>
        </div>
      `,
    });

    res.status(200).json({ message: 'OTP sent to your email' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to send OTP', error: err.message });
  }
};


module.exports = {
  register,
  login,
  sendOtp
};
