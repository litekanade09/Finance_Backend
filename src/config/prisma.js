const { PrismaClient } = require('@prisma/client');

// Singleton pattern — reuse one client across the app
const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'warn', 'error'] : ['error'],
});

module.exports = prisma;
