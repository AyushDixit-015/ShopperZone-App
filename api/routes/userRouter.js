const express = require('express');
const router = express.Router();
const { authenticate, isAdmin } = require('../middleware/authenticate');
const { allUsers, getUser, createUser, updateUser, deleteUser } = require('../controllers/userController');

//Fetch all users
router.get('/', allUsers );

//Fetch user by id
router.get('/:id', getUser );

//Create a new user
router.post('/', authenticate, createUser );

//Update user by ID
router.put('/:id', authenticate, updateUser );

//Delete user by ID
router.delete('/:id', authenticate, deleteUser);

module.exports = router;