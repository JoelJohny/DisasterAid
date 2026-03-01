const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authMiddleware } = require('../middleware/authMiddleware');

/**
 * AUTHENTICATION ROUTES
 * 
 * PUBLIC ROUTES (no authentication required):
 * - POST /api/auth/register - Create new account
 * - POST /api/auth/login - Login with email/password
 * - POST /api/auth/verify - Check if token is valid
 * 
 * PROTECTED ROUTES (authentication required):
 * - GET /api/auth/profile - Get current user's profile
 */

// PUBLIC ROUTES
// These don't use authMiddleware - anyone can access them

/**
 * REGISTER
 * Creates a new user account
 * 
 * Request body:
 * {
 *   "email": "user@example.com",
 *   "password": "securepassword",
 *   "name": "John Doe"
 * }
 */
router.post('/register', authController.register);

/**
 * LOGIN
 * Authenticates user and returns JWT token
 * 
 * Request body:
 * {
 *   "email": "user@example.com",
 *   "password": "securepassword"
 * }
 */
router.post('/login', authController.login);

/**
 * VERIFY TOKEN
 * Checks if a token is still valid
 * 
 * Headers:
 * Authorization: Bearer <token>
 */
router.post('/verify', authController.verify);

// PROTECTED ROUTES
// These use authMiddleware - must be authenticated to access

/**
 * GET PROFILE
 * Returns current user's profile information
 * 
 * Headers:
 * Authorization: Bearer <token>
 */
router.get('/profile', authMiddleware, authController.getProfile);

module.exports = router;
