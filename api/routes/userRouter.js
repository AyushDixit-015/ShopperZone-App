const express = require('express');
const router = express.Router();
const { authenticate, isAdmin } = require('../middleware/authenticate');
const { allUsers, getUser, createUser, updateUser, deleteUser } = require('../controllers/userController');

router.get('/', allUsers );
router.get('/:id', getUser );
router.post('/', authenticate, createUser );
router.put('/:id', authenticate, updateUser );
router.delete('/:id', authenticate, deleteUser);

module.exports = router;