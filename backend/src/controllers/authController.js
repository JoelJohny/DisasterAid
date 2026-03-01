const jwt = require('jsonwebtoken');
const UserModel = require('../models/userModel');

/**
 * AUTHENTICATION CONTROLLER
 * 
 * This handles all authentication logic:
 * - register: Create new accounts
 * - login: Authenticate users and issue tokens
 * - verify: Check if a token is valid
 * - getProfile: Get current user's info
 */

// JWT Secret - In production, use a long random string in .env!
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-key-change-this-in-production';
const JWT_EXPIRES_IN = '7d'; // Token valid for 7 days

/**
 * REGISTER NEW USER
 * 
 * Process:
 * 1. Validate input
 * 2. Create user (password gets hashed in the model)
 * 3. Generate JWT token
 * 4. Return token and user data
 */
const register = async (req, res) => {
    try {
        const { email, password, name, phone, role } = req.body;

        // Validation
        if (!email || !password || !name || !phone) {
            return res.status(400).json({
                error: 'Email, password, name, and phone are required'
            });
        }

        // Default role to 'Volunteer' if not provided (must match database enum values)
        const userRole = role || 'Volunteer';

        // Basic email format check
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                error: 'Invalid email format'
            });
        }

        // Password strength check (minimum 6 characters)
        if (password.length < 6) {
            return res.status(400).json({
                error: 'Password must be at least 6 characters long'
            });
        }

        const allowedRoles = ['Admin', 'Volunteer', 'Victim', 'Donor'];
        if (!allowedRoles.includes(userRole)) {
            return res.status(400).json({
                error: 'Invalid role value'
            });
        }

        // Create user
        const user = await UserModel.create({
            email,
            password,
            fullName: name,
            phone,
            role: userRole
        });

        // Generate JWT token
        // Payload contains user ID - we can retrieve user info from this later
        const token = jwt.sign(
            { userId: user.id, email: user.email },
            JWT_SECRET,
            { expiresIn: JWT_EXPIRES_IN }
        );

        // Return success response
        res.status(201).json({
            message: 'User registered successfully',
            token,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                phone: user.phone,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Register error:', error);

        if (error.message === 'Email already registered') {
            return res.status(409).json({ error: error.message });
        }

        res.status(500).json({ error: 'Registration failed' });
    }
};

/**
 * LOGIN USER
 * 
 * Process:
 * 1. Find user by email
 * 2. Verify password
 * 3. Generate new JWT token
 * 4. Return token and user data
 */
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validation
        if (!email || !password) {
            return res.status(400).json({
                error: 'Email and password are required'
            });
        }

        // Find user
        const user = await UserModel.findByEmail(email);
        if (!user) {
            return res.status(401).json({
                error: 'Invalid email or password'
            });
        }

        // Verify password
        const isValidPassword = await UserModel.verifyPassword(password, user.Password);
        if (!isValidPassword) {
            return res.status(401).json({
                error: 'Invalid email or password'
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            { userId: user.UserId, email: user.Email },
            JWT_SECRET,
            { expiresIn: JWT_EXPIRES_IN }
        );

        // Return success response (without password!)
        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user.UserId,
                email: user.Email,
                name: user.FullName,
                phone: user.Phone,
                role: user.Role
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed' });
    }
};

/**
 * VERIFY TOKEN
 * 
 * This endpoint checks if a token is still valid.
 * Useful when the app loads to check if user is still authenticated.
 */
const verify = async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1]; // Extract token from "Bearer TOKEN"

        if (!token) {
            return res.status(401).json({
                valid: false,
                error: 'No token provided'
            });
        }

        // Verify and decode token
        const decoded = jwt.verify(token, JWT_SECRET);

        // Get fresh user data
        const user = await UserModel.findById(decoded.userId);

        if (!user) {
            return res.status(401).json({
                valid: false,
                error: 'User not found'
            });
        }

        res.json({
            valid: true,
            user: {
                id: user.UserId,
                email: user.Email,
                name: user.FullName,
                phone: user.Phone,
                role: user.Role
            }
        });

    } catch (error) {
        // Token is invalid or expired
        res.status(401).json({
            valid: false,
            error: 'Invalid or expired token'
        });
    }
};

/**
 * GET USER PROFILE
 * 
 * This is a protected route example.
 * It requires valid authentication (checked by middleware).
 * req.user is set by the auth middleware.
 */
const getProfile = async (req, res) => {
    try {
        // req.user is populated by the auth middleware
        const user = await UserModel.findById(req.user.userId);

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({
            user: {
                id: user.UserId,
                email: user.Email,
                name: user.FullName,
                phone: user.Phone,
                role: user.Role
            }
        });

    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({ error: 'Failed to get profile' });
    }
};

module.exports = {
    register,
    login,
    verify,
    getProfile
};
