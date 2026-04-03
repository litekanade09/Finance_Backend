const prisma = require('../config/prisma');
const { NotFoundError, ForbiddenError } = require('../utils/errors');

const buildFilter = ({ type, category, from, to }) => {
  const where = { isDeleted: false };
  if (type) where.type = type;
  if (category) where.category = { contains: category, mode: 'insensitive' };
  if (from || to) {
    where.date = {};
    if (from) where.date.gte = new Date(from);
    if (to) where.date.lte = new Date(to);
  }
  return where;
};

const getRecords = async (query) => {
  const { type, category, from, to, page = '1', limit = '20' } = query;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const where = buildFilter({ type, category, from, to });

  const [records, total] = await Promise.all([
    prisma.record.findMany({
      where,
      skip,
      take: parseInt(limit),
      orderBy: { date: 'desc' },
      include: { createdBy: { select: { id: true, name: true, email: true } } },
    }),
    prisma.record.count({ where }),
  ]);

  return {
    records,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / parseInt(limit)),
    },
  };
};

const getRecordById = async (id) => {
  const record = await prisma.record.findFirst({
    where: { id, isDeleted: false },
    include: { createdBy: { select: { id: true, name: true, email: true } } },
  });
  if (!record) throw new NotFoundError('Record');
  return record;
};

const createRecord = async (data, userId) => {
  return prisma.record.create({
    data: { ...data, date: new Date(data.date), createdById: userId },
    include: { createdBy: { select: { id: true, name: true, email: true } } },
  });
};

const updateRecord = async (id, data) => {
  await getRecordById(id); // throws if not found / deleted
  return prisma.record.update({
    where: { id },
    data: { ...data, ...(data.date && { date: new Date(data.date) }) },
    include: { createdBy: { select: { id: true, name: true, email: true } } },
  });
};

const deleteRecord = async (id) => {
  await getRecordById(id);
  // Soft delete
  return prisma.record.update({
    where: { id },
    data: { isDeleted: true },
  });
};

module.exports = { getRecords, getRecordById, createRecord, updateRecord, deleteRecord };
