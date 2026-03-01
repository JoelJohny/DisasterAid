const { PrismaClient } = require('../generated/prisma');

// Single Prisma Client instance (reused across the app)
const prisma = new PrismaClient();

module.exports = prisma;
