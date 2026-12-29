import express from 'express';
import Transaction from '../models/Transaction.js';
import protect from '../middleware/auth.js';

const router = express.Router();

const roundMoney = (value) => Math.round(value * 100) / 100;

const formatMonthKey = (date) => {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
};

// GET /api/dashboard
router.get('/', protect, async (req, res) => {
  try {
    const now = new Date();
    const currentMonthKey = formatMonthKey(now);
    const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
    const nextMonthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));

    const transactions = await Transaction.find({ user: req.user._id }).sort({
      date: -1,
      createdAt: -1,
    });

    let monthlyIncome = 0;
    let monthlyExpenses = 0;
    let allTimeIncome = 0;
    let allTimeExpenses = 0;

    const monthlyMap = new Map();
    const categoryMap = new Map();

    for (const tx of transactions) {
      const txDate = new Date(tx.date);
      const monthKey = formatMonthKey(txDate);
      const amount = Number(tx.amount) || 0;

      // All-time totals
      if (tx.type === 'income') {
        allTimeIncome += amount;
      } else {
        allTimeExpenses += amount;
      }

      // Monthly totals map
      if (!monthlyMap.has(monthKey)) {
        monthlyMap.set(monthKey, { month: monthKey, income: 0, expenses: 0 });
      }
      const bucket = monthlyMap.get(monthKey);
      if (tx.type === 'income') {
        bucket.income += amount;
      } else {
        bucket.expenses += amount;
      }

      // Current month summary & expense category breakdown
      if (txDate >= monthStart && txDate < nextMonthStart) {
        if (tx.type === 'income') {
          monthlyIncome += amount;
        } else {
          monthlyExpenses += amount;
          categoryMap.set(tx.category, (categoryMap.get(tx.category) || 0) + amount);
        }
      }
    }

    const monthly = Array.from(monthlyMap.values())
      .sort((a, b) => a.month.localeCompare(b.month))
      .map((item) => ({
        month: item.month,
        income: roundMoney(item.income),
        expenses: roundMoney(item.expenses),
      }));

    const expenseCategoryBreakdown = Array.from(categoryMap.entries())
      .map(([category, amount]) => ({
        category,
        amount: roundMoney(amount),
        percentage:
          monthlyExpenses > 0 ? roundMoney((amount / monthlyExpenses) * 100) : 0,
      }))
      .sort((a, b) => b.amount - a.amount);

    const roundedMonthlyIncome = roundMoney(monthlyIncome);
    const roundedMonthlyExpenses = roundMoney(monthlyExpenses);
    const roundedAllTimeIncome = roundMoney(allTimeIncome);
    const roundedAllTimeExpenses = roundMoney(allTimeExpenses);

    return res.status(200).json({
      success: true,
      data: {
        summary: {
          month: currentMonthKey,
          totalIncome: roundedMonthlyIncome,
          totalExpenses: roundedMonthlyExpenses,
          currentBalance: roundMoney(roundedMonthlyIncome - roundedMonthlyExpenses),
        },
        allTime: {
          totalIncome: roundedAllTimeIncome,
          totalExpenses: roundedAllTimeExpenses,
          currentBalance: roundMoney(roundedAllTimeIncome - roundedAllTimeExpenses),
        },
        monthly,
        expenseCategoryBreakdown,
        latestTransactions: transactions.slice(0, 5),
      },
    });
  } catch (error) {
    console.error('Dashboard error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to load dashboard data.',
    });
  }
});

export default router;
