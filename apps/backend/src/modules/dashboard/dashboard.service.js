const { prisma } = require('../../config/database');

const getSummary = async (userId, month, year) => {
  const m = parseInt(month) || new Date().getMonth() + 1;
  const y = parseInt(year) || new Date().getFullYear();
  const start = new Date(y, m - 1, 1);
  const end = new Date(y, m, 0, 23, 59, 59);

  const [income, expense, prevIncome, prevExpense] = await Promise.all([
    prisma.transaction.aggregate({ where: { userId, type: 'INCOME', date: { gte: start, lte: end } }, _sum: { amount: true } }),
    prisma.transaction.aggregate({ where: { userId, type: 'EXPENSE', date: { gte: start, lte: end } }, _sum: { amount: true } }),
    // Previous month for trend
    prisma.transaction.aggregate({ where: { userId, type: 'INCOME', date: { gte: new Date(y, m - 2, 1), lte: new Date(y, m - 1, 0, 23, 59, 59) } }, _sum: { amount: true } }),
    prisma.transaction.aggregate({ where: { userId, type: 'EXPENSE', date: { gte: new Date(y, m - 2, 1), lte: new Date(y, m - 1, 0, 23, 59, 59) } }, _sum: { amount: true } }),
  ]);

  const totalIncome = income._sum.amount || 0;
  const totalExpense = expense._sum.amount || 0;
  const savings = totalIncome - totalExpense;
  const prevTotalIncome = prevIncome._sum.amount || 0;
  const prevTotalExpense = prevExpense._sum.amount || 0;

  return {
    month: m, year: y, totalIncome, totalExpense, savings,
    incomeChange: prevTotalIncome ? ((totalIncome - prevTotalIncome) / prevTotalIncome) * 100 : 0,
    expenseChange: prevTotalExpense ? ((totalExpense - prevTotalExpense) / prevTotalExpense) * 100 : 0,
    savingsRate: totalIncome > 0 ? (savings / totalIncome) * 100 : 0,
  };
};

const getSpendingByCategory = async (userId, month, year) => {
  const m = parseInt(month) || new Date().getMonth() + 1;
  const y = parseInt(year) || new Date().getFullYear();
  const start = new Date(y, m - 1, 1);
  const end = new Date(y, m, 0, 23, 59, 59);

  const transactions = await prisma.transaction.findMany({
    where: { userId, type: 'EXPENSE', date: { gte: start, lte: end }, categoryId: { not: null } },
    include: { category: true },
  });

  const map = {};
  for (const tx of transactions) {
    const key = tx.categoryId;
    if (!map[key]) map[key] = { categoryId: key, name: tx.category.name, color: tx.category.color, icon: tx.category.icon, amount: 0 };
    map[key].amount += tx.amount;
  }
  const data = Object.values(map).sort((a, b) => b.amount - a.amount);
  const total = data.reduce((sum, d) => sum + d.amount, 0);
  return data.map((d) => ({ ...d, percentage: total > 0 ? Math.round((d.amount / total) * 100) : 0 }));
};

const getMonthlyTrend = async (userId, months = 6) => {
  const results = [];
  const now = new Date();
  for (let i = months - 1; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const m = date.getMonth() + 1;
    const y = date.getFullYear();
    const start = new Date(y, m - 1, 1);
    const end = new Date(y, m, 0, 23, 59, 59);

    const [inc, exp] = await Promise.all([
      prisma.transaction.aggregate({ where: { userId, type: 'INCOME', date: { gte: start, lte: end } }, _sum: { amount: true } }),
      prisma.transaction.aggregate({ where: { userId, type: 'EXPENSE', date: { gte: start, lte: end } }, _sum: { amount: true } }),
    ]);

    results.push({
      month: m, year: y,
      label: date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
      income: inc._sum.amount || 0,
      expense: exp._sum.amount || 0,
      savings: (inc._sum.amount || 0) - (exp._sum.amount || 0),
    });
  }
  return results;
};

const getRecentTransactions = async (userId, limit = 5) => {
  return prisma.transaction.findMany({
    where: { userId },
    orderBy: { date: 'desc' },
    take: limit,
    include: { category: true },
  });
};

module.exports = { getSummary, getSpendingByCategory, getMonthlyTrend, getRecentTransactions };
