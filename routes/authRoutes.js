const express = require('express');

const router = express.Router();

// Import authentication controller
const {
    register,
    login,
    getUser,
    logout
} = require('../controllers/authController');

// Import authentication middleware
const auth = require('../middleware/authMiddleware');

// Public routes
router.post('/register', register);

router.post('/login', login);

// Protected routes
router.get('/user', auth, getUser);

router.post('/logout', auth, logout);

// Export router
module.exports = router;