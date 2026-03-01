const jwt = require('jsonwebtoken');

/**
 * AUTHENTICATION MIDDLEWARE
 * 
 * This is middleware that protects routes by requiring valid authentication.
 * 
 * HOW IT WORKS:
 * 1. Extract token from request headers (Authorization: Bearer TOKEN)
 * 2. Verify token is valid and not expired
 * 3. Decode token to get user information
 * 4. Attach user info to request object (req.user)
 * 5. Allow request to continue to the route handler
 * 
 * USAGE:
 * Apply this to any route that requires authentication:
 * router.get('/protected-route', authMiddleware, controller);
 */

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-key-change-this-in-production';

const authMiddleware = (req, res, next) => {
    try {
        // Get token from Authorization header
        // Expected format: "Authorization: Bearer <token>"
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            return res.status(401).json({
                error: 'Access denied. No token provided.'
            });
        }

        // Extract the token (remove "Bearer " prefix)
        const token = authHeader.split(' ')[1];

        if (!token) {
            return res.status(401).json({
                error: 'Access denied. Invalid token format.'
            });
        }

        // Verify token
        // This will throw an error if token is invalid or expired
        const decoded = jwt.verify(token, JWT_SECRET);

        // Attach user info to request object
        // Now route handlers can access req.user
        req.user = decoded;

        // Continue to the next middleware/route handler
        next();

    } catch (error) {
        // Token verification failed
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({
                error: 'Invalid token.'
            });
        }

        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                error: 'Token expired. Please login again.'
            });
        }

        // Other errors
        res.status(500).json({
            error: 'Authentication error.'
        });
    }
};

/**
 * OPTIONAL AUTH MIDDLEWARE
 * 
 * This middleware attaches user info if a valid token is present,
 * but allows the request to continue even without authentication.
 * 
 * Useful for routes that have different behavior for authenticated users
 * but are accessible to everyone.
 */
const optionalAuthMiddleware = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (authHeader) {
            const token = authHeader.split(' ')[1];

            if (token) {
                const decoded = jwt.verify(token, JWT_SECRET);
                req.user = decoded;
            }
        }

        // Always continue, whether token was present/valid or not
        next();

    } catch (error) {
        // If token is invalid, just continue without user info
        next();
    }
};

module.exports = {
    authMiddleware,
    optionalAuthMiddleware
};
