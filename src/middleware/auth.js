const { verifyToken } = require('../utils/jwt');
const { UnauthorizedError } = require('../utils/errors');
const prisma = require('../config/prisma');

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('No token provided');
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);

    // Fetch fresh user from DB so we always have current role/status
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: { id: true, email: true, name: true, role: true, status: true },
    });

    if (!user) throw new UnauthorizedError('User no longer exists');
    if (user.status === 'INACTIVE') throw new UnauthorizedError('Account is inactive');

    req.user = user;
    next();
  } catch (err) {
    // JsonWebTokenError or TokenExpiredError
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      return next(new UnauthorizedError('Invalid or expired token'));
    }
    next(err);
  }
};

module.exports = { authenticate };
