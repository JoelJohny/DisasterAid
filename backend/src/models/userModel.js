const prisma = require('../config/prisma');
const bcrypt = require('bcryptjs');

/**
 * USER MODEL
 * 
 * This model handles all user-related database operations using Prisma ORM.
 * It provides methods for creating users, finding them, and verifying passwords.
 */

class UserModel {
    /**
     * CREATE NEW USER
     * 
     * Steps:
     * 1. Hash the password using bcrypt (10 salt rounds = good security/speed balance)
     * 2. Insert user into database via Prisma
     * 3. Return user data WITHOUT password
     * 
     * @param {Object} userData - {email, password, fullName, phone, role}
     * @returns {Object} Created user (without password)
     */
    static async create(userData) {
        const { email, password, fullName, phone, role } = userData;

        // Hash password before storing (CRITICAL for security!)
        const hashedPassword = await bcrypt.hash(password, 10);

        try {
            const user = await prisma.user.create({
                data: {
                    Email: email,
                    Password: hashedPassword,
                    FullName: fullName,
                    Phone: phone,
                    Role: role
                },
                select: {
                    UserId: true,
                    Email: true,
                    FullName: true,
                    Phone: true,
                    Role: true
                }
            });

            return {
                id: user.UserId,
                email: user.Email,
                name: user.FullName,
                phone: user.Phone,
                role: user.Role
            };
        } catch (error) {
            // Check for duplicate email (Prisma unique constraint violation)
            if (error.code === 'P2002') {
                throw new Error('Email already registered');
            }
            throw error;
        }
    }

    /**
     * FIND USER BY EMAIL
     * 
     * Used during login to retrieve user data.
     * Returns user WITH password so we can verify it.
     * 
     * @param {string} email
     * @returns {Object|null} User object or null if not found
     */
    static async findByEmail(email) {
        return await prisma.user.findUnique({
            where: { Email: email }
        });
    }

    /**
     * FIND USER BY ID
     * 
     * Used to get user info from token's user ID.
     * Returns user WITHOUT password.
     * 
     * @param {number} id
     * @returns {Object|null} User object or null if not found
     */
    static async findById(id) {
        return await prisma.user.findUnique({
            where: { UserId: id },
            select: {
                UserId: true,
                Email: true,
                FullName: true,
                Phone: true,
                Role: true,
                IsActive: true,
                CreatedAt: true
            }
        });
    }

    /**
     * VERIFY PASSWORD
     * 
     * Compares plain text password with hashed password.
     * Uses bcrypt.compare() which is timing-attack resistant.
     * 
     * @param {string} plainPassword - Password from login form
     * @param {string} hashedPassword - Password from database
     * @returns {boolean} True if passwords match
     */
    static async verifyPassword(plainPassword, hashedPassword) {
        return await bcrypt.compare(plainPassword, hashedPassword);
    }
}

module.exports = UserModel;
