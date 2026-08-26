const express = require('express');
const rateLimit = require('express-rate-limit');
const {
  registerUser,
  loginUser,
  getMe,
  listUsers,
  updateUserRole,
  createUser,
  getUserById,
  updateUser,
  deleteUser,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'production' ? 10 : 500,
  message: { message: 'Too many authentication attempts. Please try again in 15 minutes.' },
});

router.post('/register', authLimiter, registerUser);
router.post('/login', authLimiter, loginUser);
router.get('/me', protect, getMe);

// Admin user management
router.get('/users', protect, requireRole('admin'), listUsers);
router.post('/users', protect, requireRole('admin'), createUser);
router.get('/users/:id', protect, requireRole('admin'), getUserById);
router.put('/users/:id', protect, requireRole('admin'), updateUser);
router.delete('/users/:id', protect, requireRole('admin'), deleteUser);

module.exports = router;
