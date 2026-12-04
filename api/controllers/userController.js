const User = require('../models/userModel');

const allUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');

    if (users.length === 0) {
      return res.json({
        message: 'No users found',
      });
    }

    res.status(200).json(users);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

const getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
      return res.status(404).json({
        message: 'User not found',
      });
    }

    res.status(200).json(user);
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid user ID' });
    }
    res.status(500).json({
      message: err.message,
    });
  }
};

const createUser = async (req, res) => {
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
    res.status(400).json({
      message: err.message,
    });
  }
};

const updateUser = async (req, res) => {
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
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid user ID' });
    }
    res.status(400).json({
      message: err.message,
    });
  }
};

const deleteUser = async (req, res) => {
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
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid user ID' });
    }
    res.status(500).json({
      message: err.message,
    });
  }
};

module.exports = {
  allUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
};


