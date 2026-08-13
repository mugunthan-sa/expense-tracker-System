const db = require('../config/db');

class Expense {
    // Create expense
    static async create(expenseData) {
        const [result] = await db.execute(
            'INSERT INTO expenses (description, amount, category_id, date) VALUES (?, ?, ?, ?)',
            [expenseData.description, expenseData.amount, expenseData.category_id, expenseData.date]
        );
        return this.findById(result.insertId);
    }

    // Get all expenses with category info
    static async findAll() {
        const [rows] = await db.execute(`
            SELECT e.*, c.name as category_name, c.color as category_color 
            FROM expenses e 
            LEFT JOIN categories c ON e.category_id = c.id 
            ORDER BY e.date DESC
        `);
        return rows;
    }

    // Find by ID
    static async findById(id) {
        const [rows] = await db.execute(`
            SELECT e.*, c.name as category_name, c.color as category_color 
            FROM expenses e 
            LEFT JOIN categories c ON e.category_id = c.id 
            WHERE e.id = ?
        `, [id]);
        return rows[0];
    }

    // Update expense
    static async update(id, expenseData) {
        await db.execute(
            'UPDATE expenses SET description = ?, amount = ?, category_id = ?, date = ? WHERE id = ?',
            [expenseData.description, expenseData.amount, expenseData.category_id, expenseData.date, id]
        );
        return this.findById(id);
    }

    // Delete expense
    static async delete(id) {
        const [result] = await db.execute('DELETE FROM expenses WHERE id = ?', [id]);
        return result.affectedRows > 0;
    }

    // Get monthly summary
    static async getMonthlySummary(year, month) {
        const [rows] = await db.execute(`
            SELECT 
                c.name as category_name,
                c.color as category_color,
                SUM(e.amount) as total_amount,
                COUNT(e.id) as expense_count
            FROM expenses e
            LEFT JOIN categories c ON e.category_id = c.id
            WHERE YEAR(e.date) = ? AND MONTH(e.date) = ?
            GROUP BY c.id, c.name, c.color
            ORDER BY total_amount DESC
        `, [year, month]);
        return rows;
    }

    // Get year-month list for filter
    static async getAvailableMonths() {
        // Get current year
        const currentYear = new Date().getFullYear();

        // Generate all months for the current year
        const months = [];
        for (let month = 1; month <= 12; month++) {
            const date = new Date(currentYear, month - 1, 1);
            months.push({
                year: currentYear,
                month: month,
                year_month: `${currentYear}-${String(month).padStart(2, '0')}`,
                formatted_date: date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' })
            });
        }

        return months;
    }

    // Get category-wise expenses for specific period
    static async getCategoryExpenses(year, month) {
        const [rows] = await db.execute(`
            SELECT 
                c.id,
                c.name,
                c.color,
                COALESCE(SUM(e.amount), 0) as total,
                COUNT(e.id) as count
            FROM categories c
            LEFT JOIN expenses e ON c.id = e.category_id 
                AND YEAR(e.date) = ? 
                AND MONTH(e.date) = ?
            GROUP BY c.id, c.name, c.color
            ORDER BY total DESC
        `, [year, month]);
        return rows;
    }

    // Get total expenses for current month
    static async getCurrentMonthTotal() {
        const [rows] = await db.execute(`
            SELECT COALESCE(SUM(amount), 0) as total 
            FROM expenses 
            WHERE YEAR(date) = YEAR(CURDATE()) 
            AND MONTH(date) = MONTH(CURDATE())
        `);
        return rows[0].total;
    }
}

// Category model
class Category {
    static async findAll() {
        const [rows] = await db.execute('SELECT * FROM categories ORDER BY name');
        return rows;
    }

    static async findById(id) {
        const [rows] = await db.execute('SELECT * FROM categories WHERE id = ?', [id]);
        return rows[0];
    }
}

module.exports = { Expense, Category };