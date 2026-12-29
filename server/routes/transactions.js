import express from 'express';
import mongoose from 'mongoose';
import Transaction from '../models/Transaction.js';
import protect from '../middleware/auth.js';

const router = express.Router();

// All transaction routes require authentication
router.use(protect);

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// POST /api/transactions
router.post('/', async (req, res) => {
  try {
    const { title, amount, type, category, date, description } = req.body || {};

    if (typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Title is required.',
      });
    }

    const parsedAmount = Number(amount);
    if (amount === undefined || amount === null || amount === '' || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Amount must be a number greater than 0.',
      });
    }

    if (type !== 'income' && type !== 'expense') {
      return res.status(400).json({
        success: false,
        message: 'Type must be either "income" or "expense".',
      });
    }

    if (typeof category !== 'string' || !category.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Category is required.',
      });
    }

    let parsedDate = new Date();
    if (date !== undefined && date !== null && date !== '') {
      parsedDate = new Date(date);
      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: 'Please provide a valid date.',
        });
      }
    }

    const transaction = await Transaction.create({
      user: req.user._id,
      title: title.trim(),
      amount: Math.round(parsedAmount * 100) / 100,
      type,
      category: category.trim(),
      date: parsedDate,
      description: typeof description === 'string' ? description.trim() : '',
    });

    return res.status(201).json({
      success: true,
      data: transaction,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: Object.values(error.errors)
          .map((e) => e.message)
          .join(', '),
      });
    }
    console.error('Create transaction error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to create transaction.',
    });
  }
});

// GET /api/transactions
router.get('/', async (req, res) => {
  try {
    const filter = { user: req.user._id };

    if (req.query.type === 'income' || req.query.type === 'expense') {
      filter.type = req.query.type;
    }

    if (typeof req.query.category === 'string' && req.query.category.trim()) {
      filter.category = req.query.category.trim();
    }

    const transactions = await Transaction.find(filter).sort({
      date: -1,
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: transactions.length,
      data: transactions,
    });
  } catch (error) {
    console.error('Fetch transactions error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch transactions.',
    });
  }
});

// PUT /api/transactions/:id
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid transaction ID.',
      });
    }

    const transaction = await Transaction.findOne({ _id: id, user: req.user._id });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found.',
      });
    }

    const { title, amount, type, category, date, description } = req.body || {};

    if (title !== undefined) {
      if (typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Title cannot be empty.',
        });
      }
      transaction.title = title.trim();
    }

    if (amount !== undefined) {
      const parsedAmount = Number(amount);
      if (amount === null || amount === '' || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Amount must be a number greater than 0.',
        });
      }
      transaction.amount = Math.round(parsedAmount * 100) / 100;
    }

    if (type !== undefined) {
      if (type !== 'income' && type !== 'expense') {
        return res.status(400).json({
          success: false,
          message: 'Type must be either "income" or "expense".',
        });
      }
      transaction.type = type;
    }

    if (category !== undefined) {
      if (typeof category !== 'string' || !category.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Category cannot be empty.',
        });
      }
      transaction.category = category.trim();
    }

    if (date !== undefined) {
      const parsedDate = new Date(date);
      if (date === null || date === '' || Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: 'Please provide a valid date.',
        });
      }
      transaction.date = parsedDate;
    }

    if (description !== undefined) {
      transaction.description = typeof description === 'string' ? description.trim() : '';
    }

    await transaction.save();

    return res.status(200).json({
      success: true,
      data: transaction,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: Object.values(error.errors)
          .map((e) => e.message)
          .join(', '),
      });
    }
    console.error('Update transaction error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to update transaction.',
    });
  }
});

// DELETE /api/transactions/:id
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid transaction ID.',
      });
    }

    const transaction = await Transaction.findOneAndDelete({
      _id: id,
      user: req.user._id,
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Transaction deleted successfully.',
    });
  } catch (error) {
    console.error('Delete transaction error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete transaction.',
    });
  }
});

export default router;
