const bcrypt = require('bcryptjs');
const prisma = require('../config/prisma');
const { signToken } = require('../utils/jwt');
const { ConflictError, UnauthorizedError } = require('../utils/errors');

const register = async ({ email, password, name, role }) => {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new ConflictError('Email already in use');

  const hashed = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: { email, password: hashed, name, role: role || 'VIEWER' },
    select: { id: true, email: true, name: true, role: true, status: true, createdAt: true },
  });

  const token = signToken({ id: user.id, role: user.role });
  return { user, token };
};

const login = async ({ email, password }) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new UnauthorizedError('Invalid email or password');
  if (user.status === 'INACTIVE') throw new UnauthorizedError('Account is inactive');

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) throw new UnauthorizedError('Invalid email or password');

  const token = signToken({ id: user.id, role: user.role });

  const { password: _, ...safeUser } = user;
  return { user: safeUser, token };
};

module.exports = { register, login };
