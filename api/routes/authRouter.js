
const express = require('express');
const router = express.Router();
const User = require('../models/userModel');

// Register a new user
router.post('/new', async (req, res) => {
    const { first_name, last_name, email, password, mobile } = req.body;

    try {
        const user = await User.findOne({ email });

        if (user) {
            return res.status(409).json({
                message: "You are already registered"
            });
        } else {
            const newUser = new User({first_name,last_name,email,password,mobile});

            const result = await newUser.save();

            res.status(201).json({
                message: "Registration successful",
                user: {
                    first_name: result.first_name,
                    last_name: result.last_name,
                    email: result.email,
                    mobile: result.mobile,
                    role: result.role
                }
            });
        }

    } catch (err) {
        res.status(400).json({
            message: err.message
        });
    }
});

// Login an existing user
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const isPasswordCorrect = await user.comparePassword(password);

        if (!isPasswordCorrect) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        res.json({
            message: "Login successful",
            user: {
                first_name: user.first_name,
                last_name: user.last_name,
                email: user.email,
                mobile: user.mobile,
                role: user.role
            }
        });

    } catch (err) {
        res.status(400).json({
            message: err.message
        });
    }
});

module.exports = router;
