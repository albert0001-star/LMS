const express = require('express');
const router = express.Router();
const { authMiddleware, restrictTo } = require('../middleware/auth');
// Import the functions from your controller
const { register, login, getAllUsers, deleteUser } = require('../controllers/authController');

router.post('/register', register);
router.post('/login', login);

// Route to get students/users
router.get('/users', authMiddleware, restrictTo('admin', 'superadmin'), getAllUsers); 
router.delete('/users/:id', authMiddleware, restrictTo('superadmin'), deleteUser);

module.exports = router;