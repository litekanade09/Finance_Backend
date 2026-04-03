const prisma = require('../config/prisma');

// Overall summary: total income, expenses, net balance
const getSummary = async () => {
  const result = await prisma.record.groupBy({
    by: ['type'],
    where: { isDeleted: false },
    _sum: { amount: true },
    _count: { id: true },
  });

  const income = result.find((r) => r.type === 'INCOME');
  const expense = result.find((r) => r.type === 'EXPENSE');

  const totalIncome = income?._sum.amount || 0;
  const totalExpenses = expense?._sum.amount || 0;

  return {
    totalIncome,
    totalExpenses,
    netBalance: totalIncome - totalExpenses,
    totalRecords: (income?._count.id || 0) + (expense?._count.id || 0),
  };
};

// Category-wise totals broken down by type
const getCategoryBreakdown = async () => {
  const result = await prisma.record.groupBy({
    by: ['category', 'type'],
    where: { isDeleted: false },
    _sum: { amount: true },
    _count: { id: true },
    orderBy: { _sum: { amount: 'desc' } },
  });

  return result.map((r) => ({
    category: r.category,
    type: r.type,
    total: r._sum.amount,
    count: r._count.id,
  }));
};

// Monthly trends for the last N months
const getMonthlyTrends = async (months = 6) => {
  const from = new Date();
  from.setMonth(from.getMonth() - months);

  const records = await prisma.record.findMany({
    where: { isDeleted: false, date: { gte: from } },
    select: { amount: true, type: true, date: true },
    orderBy: { date: 'asc' },
  });

  // Group by YYYY-MM in JS (avoids raw SQL / DB-specific date functions)
  const monthly = {};
  for (const r of records) {
    const key = r.date.toISOString().slice(0, 7); // "2024-03"
    if (!monthly[key]) monthly[key] = { month: key, income: 0, expenses: 0 };
    if (r.type === 'INCOME') monthly[key].income += r.amount;
    else monthly[key].expenses += r.amount;
  }

  return Object.values(monthly).map((m) => ({
    ...m,
    net: m.income - m.expenses,
  }));
};

// Recent activity — last N records
const getRecentActivity = async (limit = 10) => {
  return prisma.record.findMany({
    where: { isDeleted: false },
    take: limit,
    orderBy: { createdAt: 'desc' },
    include: { createdBy: { select: { id: true, name: true } } },
  });
};

module.exports = { getSummary, getCategoryBreakdown, getMonthlyTrends, getRecentActivity };
