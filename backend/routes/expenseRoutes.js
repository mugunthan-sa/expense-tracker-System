const express = require('express');
const router = express.Router();
const expenseController = require('../controllers/expenseController');

// Expense routes
router.get('/expenses', expenseController.getAllExpenses);
router.get('/expenses/:id', expenseController.getExpenseById);
router.post('/expenses', expenseController.createExpense);
router.put('/expenses/:id', expenseController.updateExpense);
router.delete('/expenses/:id', expenseController.deleteExpense);

// Summary routes
router.get('/summary/monthly/:year/:month', expenseController.getMonthlySummary);
router.get('/summary/months', expenseController.getAvailableMonths);
router.get('/summary/category/:year/:month', expenseController.getCategoryExpenses);
router.get('/summary/current-month-total', expenseController.getCurrentMonthTotal);

// Category routes
router.get('/categories', expenseController.getAllCategories);

module.exports = router;