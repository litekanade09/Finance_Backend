const { AppError } = require('../utils/errors');

// Handles Prisma unique constraint violations
const handlePrismaError = (err) => {
  if (err.code === 'P2002') {
    const field = err.meta?.target?.[0] || 'field';
    return { message: `${field} already exists`, statusCode: 409 };
  }
  if (err.code === 'P2025') {
    return { message: 'Record not found', statusCode: 404 };
  }
  return null;
};

const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';

  // Handle Prisma errors
  const prismaError = handlePrismaError(err);
  if (prismaError) {
    statusCode = prismaError.statusCode;
    message = prismaError.message;
  }

  // Log unexpected errors in dev
  if (statusCode === 500 && process.env.NODE_ENV === 'development') {
    console.error('[ERROR]', err);
  }

  return res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && statusCode === 500 && { stack: err.stack }),
  });
};

module.exports = { errorHandler };
