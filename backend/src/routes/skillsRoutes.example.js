// EXAMPLE: How to protect your Skills routes with authentication

const express = require('express');
const router = express.Router();
const skillsController = require('../controllers/skillsController');
const { authMiddleware, optionalAuthMiddleware } = require('../middleware/authMiddleware');

/**
 * SKILLS ROUTES - WITH AUTHENTICATION
 * 
 * This shows different authentication patterns:
 * 1. Public routes - anyone can access
 * 2. Protected routes - must be authenticated
 * 3. Optional auth - different behavior for logged-in users
 */

// ✅ PUBLIC ROUTE - No authentication required
// Anyone can view all skills
router.get('/', skillsController.getAllSkills);

// 🔒 PROTECTED ROUTE - Authentication required
// Only logged-in users can create skills
// The authMiddleware adds req.user (contains userId, email)
router.post('/', authMiddleware, skillsController.createReport);

// 🔒 PROTECTED ROUTE - Update skill
// Only logged-in users can update
router.put('/:id', authMiddleware, skillsController.updateSkill);

// 🔒 PROTECTED ROUTE - Delete skill
// Only logged-in users can delete
router.delete('/:id', authMiddleware, skillsController.deleteSkill);

// 🔓 OPTIONAL AUTH - Works with or without login
// Shows different data based on authentication
router.get('/recommended', optionalAuthMiddleware, skillsController.getRecommended);
// In controller: if (req.user) { // personalized } else { // generic }

/**
 * ACCESSING USER INFO IN CONTROLLERS
 * 
 * When a route uses authMiddleware, you can access user info:
 */

// Example controller with auth:
const createReport = async (req, res) => {
    try {
        // Get user ID from token (set by authMiddleware)
        const userId = req.user.userId;
        const userEmail = req.user.email;

        // Associate data with user
        const reportData = {
            ...req.body,
            userId: userId,        // Add user ID to report
            createdBy: userEmail
        };

        // Save to database...
        res.json({ message: 'Report created', data: reportData });

    } catch (error) {
        res.status(500).json({ error: 'Failed to create report' });
    }
};

module.exports = router;
