const prisma = require('../config/prisma');
const { NotFoundError } = require('../utils/errors');

const safeSelect = {
  id: true, email: true, name: true,
  role: true, status: true, createdAt: true, updatedAt: true,
};

const getAllUsers = async () => {
  return prisma.user.findMany({ select: safeSelect, orderBy: { createdAt: 'desc' } });
};

const getUserById = async (id) => {
  const user = await prisma.user.findUnique({ where: { id }, select: safeSelect });
  if (!user) throw new NotFoundError('User');
  return user;
};

const updateUser = async (id, data) => {
  await getUserById(id); // throws if not found
  return prisma.user.update({ where: { id }, data, select: safeSelect });
};

const deleteUser = async (id) => {
  await getUserById(id);
  // Soft delete by setting status to INACTIVE
  return prisma.user.update({
    where: { id },
    data: { status: 'INACTIVE' },
    select: safeSelect,
  });
};

module.exports = { getAllUsers, getUserById, updateUser, deleteUser };
