const { Expense, Category } = require('../models/expenseModel');

// Get all expenses
exports.getAllExpenses = async (req, res) => {
    try {
        const expenses = await Expense.findAll();
        res.json(expenses);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get expense by ID
exports.getExpenseById = async (req, res) => {
    try {
        const expense = await Expense.findById(req.params.id);
        if (!expense) {
            return res.status(404).json({ error: 'Expense not found' });
        }
        res.json(expense);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Create new expense
exports.createExpense = async (req, res) => {
    try {
        const { description, amount, category_id, date } = req.body;
        
        if (!description || !amount || !date) {
            return res.status(400).json({ error: 'Description, amount, and date are required' });
        }

        const expense = await Expense.create({
            description,
            amount: parseFloat(amount),
            category_id: category_id || null,
            date
        });
        
        res.status(201).json(expense);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Update expense
exports.updateExpense = async (req, res) => {
    try {
        const { description, amount, category_id, date } = req.body;
        
        const expense = await Expense.update(req.params.id, {
            description,
            amount: parseFloat(amount),
            category_id: category_id || null,
            date
        });
        
        res.json(expense);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Delete expense
exports.deleteExpense = async (req, res) => {
    try {
        const deleted = await Expense.delete(req.params.id);
        if (!deleted) {
            return res.status(404).json({ error: 'Expense not found' });
        }
        res.json({ message: 'Expense deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get monthly summary
exports.getMonthlySummary = async (req, res) => {
    try {
        const { year, month } = req.params;
        const summary = await Expense.getMonthlySummary(year, month);
        res.json(summary);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get available months
exports.getAvailableMonths = async (req, res) => {
    try {
        const months = await Expense.getAvailableMonths();
        res.json(months);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get category expenses
exports.getCategoryExpenses = async (req, res) => {
    try {
        const { year, month } = req.params;
        const expenses = await Expense.getCategoryExpenses(year, month);
        res.json(expenses);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get current month total
exports.getCurrentMonthTotal = async (req, res) => {
    try {
        const total = await Expense.getCurrentMonthTotal();
        res.json({ total });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get all categories
exports.getAllCategories = async (req, res) => {
    try {
        const categories = await Category.findAll();
        res.json(categories);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};