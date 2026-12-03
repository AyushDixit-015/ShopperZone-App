const express = require('express');
const router = express.Router();
const User = require('../models/userModel');
const authenticate = require('../middleware/authenticate');

//Fetch all users
router.get('/', async (req, res) => {
  try {
    const allUsers = await User.find().select('-password');

    if (allUsers.length === 0) {
      return res.json({
        message: 'No users found',
      });
    }

    res.status(200).json(allUsers);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
});

//Fetch user by id
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
      return res.status(404).json({
        message: 'User not found',
      });
    }

    res.status(200).json(user);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
});

//Create a new user
router.post('/', authenticate, async (req, res) => {
  try {
    const { first_name, last_name, email, password, mobile, address, role } = req.body;

    const newUser = await User.create({
      first_name,
      last_name,
      email,
      password,
      mobile,
      address,
      role,
    });

    const userResponse = newUser.toObject();
    delete userResponse.password;

    res.status(201).json(userResponse);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
});

//Update user by ID
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { first_name, last_name, email, mobile, address, role } = req.body;

    const updatedData = {
      first_name,
      last_name,
      email,
      mobile,
      address,
      role,
    };

    Object.keys(updatedData).forEach((key) => {
      if (updatedData[key] === undefined) {
        delete updatedData[key];
      }
    });

    const updatedUser = await User.findByIdAndUpdate(req.params.id, updatedData, {
      new: true,
      runValidators: true,
    }).select('-password');

    if (!updatedUser) {
      return res.status(404).json({
        message: 'User not found',
      });
    }

    res.status(200).json({
      message: 'User updated successfully',
      user: updatedUser,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
});

//Delete user by ID
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const deletedUser = await User.findByIdAndDelete(req.params.id).select('-password');

    if (!deletedUser) {
      return res.status(404).json({
        message: 'User not found',
      });
    }

    res.status(200).json({
      message: 'User deleted successfully',
      user: deletedUser,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
});

module.exports = router;