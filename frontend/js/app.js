class ExpenseTracker {
    constructor() {
        this.expenses = [];
        this.categories = [];
        this.filteredExpenses = [];
        this.currentFilter = {
            month: '',
            category: ''
        };
        

        
        this.initializeElements();
        this.initializeEvents();
        this.loadInitialData();
    }

    initializeElements() {
        // Modal elements
        this.modal = document.getElementById('expenseModal');
        this.modalTitle = document.getElementById('modalTitle');
        this.expenseForm = document.getElementById('expenseForm');
        this.expenseId = document.getElementById('expenseId');
        this.description = document.getElementById('description');
        this.amount = document.getElementById('amount');
        this.category = document.getElementById('category');
        this.date = document.getElementById('date');

        // Buttons
        this.addExpenseBtn = document.getElementById('addExpenseBtn');
        this.applyFilter = document.getElementById('applyFilter');
        this.clearFilter = document.getElementById('clearFilter');

        // Filter elements
        this.monthFilter = document.getElementById('monthFilter');
        this.categoryFilter = document.getElementById('categoryFilter');

        // Display elements
        this.expensesTableBody = document.getElementById('expensesTableBody');
        this.currentMonthTotal = document.getElementById('currentMonthTotal');
        this.thisMonthTotal = document.getElementById('thisMonthTotal');
        this.monthlySummary = document.getElementById('monthlySummary');

        // Set today's date as default
        this.date.value = new Date().toISOString().split('T')[0];
    }

    initializeEvents() {
        // Modal events
        this.addExpenseBtn.addEventListener('click', () => this.openModal());
        document.querySelectorAll('.close-modal').forEach(btn => {
            btn.addEventListener('click', () => this.closeModal());
        });

        // Form submission
        this.expenseForm.addEventListener('submit', (e) => this.handleSubmit(e));

        // Filter events
        this.applyFilter.addEventListener('click', () => this.applyFilters());
        this.clearFilter.addEventListener('click', () => this.clearFilters());

        // Close modal when clicking outside
        window.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.closeModal();
            }
        });
    }

    async loadInitialData() {
        try {
            await this.loadCategories();
            await this.loadExpenses();
            await this.loadAvailableMonths();
            await this.updateCurrentMonthTotal();

        } catch (error) {
            console.error('Error loading initial data:', error);
            this.showError('Failed to load data');
        }
    }

    async loadExpenses() {
        try {
            const response = await fetch('/api/expenses');
            this.expenses = await response.json();
            this.filteredExpenses = [...this.expenses];
            this.renderExpenses();
        } catch (error) {
            console.error('Error loading expenses:', error);
            throw error;
        }
    }

    async loadCategories() {
        try {
            const response = await fetch('/api/categories');
            this.categories = await response.json();
            this.populateCategorySelects();
        } catch (error) {
            console.error('Error loading categories:', error);
            throw error;
        }
    }

    async loadAvailableMonths() {
        try {
            const response = await fetch('/api/summary/months');
            const months = await response.json();
            this.populateMonthFilter(months);
        } catch (error) {
            console.error('Error loading months:', error);
            throw error;
        }
    }

    async updateCurrentMonthTotal() {
        try {
            const response = await fetch('/api/summary/current-month-total');
            const data = await response.json();
            this.currentMonthTotal.textContent = `$${data.total.toFixed(2)}`;
            this.thisMonthTotal.textContent = `$${data.total.toFixed(2)}`;
        } catch (error) {
            console.error('Error updating current month total:', error);
        }
    }

    populateCategorySelects() {
        // Populate main category select
        this.category.innerHTML = '<option value="">Select Category</option>';
        this.categoryFilter.innerHTML = '<option value="">All Categories</option>';
        
        this.categories.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat.id;
            option.textContent = cat.name;
            this.category.appendChild(option.cloneNode(true));
            
            const filterOption = option.cloneNode(true);
            this.categoryFilter.appendChild(filterOption);
        });
    }

    populateMonthFilter(months) {
        this.monthFilter.innerHTML = '<option value="">All Months</option>';
        months.forEach(month => {
            const option = document.createElement('option');
            option.value = `${month.year}-${String(month.month).padStart(2, '0')}`;
            option.textContent = month.formatted_date;
            this.monthFilter.appendChild(option);
        });
    }

    renderExpenses() {
        if (this.filteredExpenses.length === 0) {
            this.expensesTableBody.innerHTML = `
                <tr class="empty-state">
                    <td colspan="5">
                        <i class="fas fa-receipt"></i>
                        <p>No expenses found. Add your first expense!</p>
                    </td>
                </tr>
            `;
            return;
        }

        this.expensesTableBody.innerHTML = this.filteredExpenses.map(expense => `
            <tr>
                <td>${new Date(expense.date).toLocaleDateString()}</td>
                <td>${expense.description}</td>
                <td>
                    ${expense.category_name ? 
                        `<span class="category-badge" style="background-color: ${expense.category_color}">
                            ${expense.category_name}
                         </span>` 
                        : 'Uncategorized'}
                </td>
                <td class="amount expense">$${parseFloat(expense.amount).toFixed(2)}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-edit btn" onclick="expenseTracker.editExpense(${expense.id})">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="btn-danger btn" onclick="expenseTracker.deleteExpense(${expense.id})">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    openModal(expense = null) {
        if (expense) {
            this.modalTitle.textContent = 'Edit Expense';
            this.expenseId.value = expense.id;
            this.description.value = expense.description;
            this.amount.value = expense.amount;
            this.category.value = expense.category_id || '';
            this.date.value = expense.date;
        } else {
            this.modalTitle.textContent = 'Add New Expense';
            this.expenseForm.reset();
            this.date.value = new Date().toISOString().split('T')[0];
        }
        this.modal.classList.add('active');
    }

    closeModal() {
        this.modal.classList.remove('active');
        this.expenseForm.reset();
        this.expenseId.value = '';
    }

    async handleSubmit(e) {
        e.preventDefault();
        
        const expenseData = {
            description: this.description.value,
            amount: this.amount.value,
            category_id: this.category.value || null,
            date: this.date.value
        };

        const expenseId = this.expenseId.value;
        const url = expenseId ? `/api/expenses/${expenseId}` : '/api/expenses';
        const method = expenseId ? 'PUT' : 'POST';

        try {
            const response = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(expenseData)
            });

            if (response.ok) {
                this.closeModal();
                await this.loadExpenses();
                await this.updateCurrentMonthTotal();
                this.showSuccess(expenseId ? 'Expense updated!' : 'Expense added!');
            } else {
                throw new Error('Failed to save expense');
            }
        } catch (error) {
            console.error('Error saving expense:', error);
            this.showError('Failed to save expense');
        }
    }

    async editExpense(id) {
        try {
            const response = await fetch(`/api/expenses/${id}`);
            const expense = await response.json();
            this.openModal(expense);
        } catch (error) {
            console.error('Error loading expense:', error);
            this.showError('Failed to load expense');
        }
    }

    async deleteExpense(id) {
        if (!confirm('Are you sure you want to delete this expense?')) {
            return;
        }

        try {
            const response = await fetch(`/api/expenses/${id}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                await this.loadExpenses();
                await this.updateCurrentMonthTotal();
                this.showSuccess('Expense deleted!');
            } else {
                throw new Error('Failed to delete expense');
            }
        } catch (error) {
            console.error('Error deleting expense:', error);
            this.showError('Failed to delete expense');
        }
    }

    applyFilters() {
        this.currentFilter = {
            month: this.monthFilter.value,
            category: this.categoryFilter.value
        };

        this.filteredExpenses = this.expenses.filter(expense => {
            const expenseDate = new Date(expense.date);
            const expenseMonth = `${expenseDate.getFullYear()}-${String(expenseDate.getMonth() + 1).padStart(2, '0')}`;
            
            const monthMatch = !this.currentFilter.month || expenseMonth === this.currentFilter.month;
            const categoryMatch = !this.currentFilter.category || expense.category_id == this.currentFilter.category;
            
            return monthMatch && categoryMatch;
        });

        this.renderExpenses();
        
        // Update summary for filtered month
        if (this.currentFilter.month) {
            const [year, month] = this.currentFilter.month.split('-');
            this.updateMonthlySummary(year, month);
        } else {
            this.monthlySummary.innerHTML = '<p>Select a month to view summary</p>';
        }
    }

    clearFilters() {
        this.monthFilter.value = '';
        this.categoryFilter.value = '';
        this.currentFilter = { month: '', category: '' };
        this.filteredExpenses = [...this.expenses];
        this.renderExpenses();
        this.monthlySummary.innerHTML = '<p>Select a month to view summary</p>';
    }

    async updateMonthlySummary(year, month) {
        try {
            const response = await fetch(`/api/summary/monthly/${year}/${month}`);
            const summary = await response.json();
            
            if (summary.length === 0) {
                this.monthlySummary.innerHTML = '<p>No expenses for this month</p>';
                return;
            }

            const total = summary.reduce((sum, item) => sum + parseFloat(item.total_amount), 0);
            
            let html = `
                <div class="summary-total">
                    <h4>Total: $${total.toFixed(2)}</h4>
                </div>
            `;
            
            summary.forEach(item => {
                const percentage = total > 0 ? ((item.total_amount / total) * 100).toFixed(1) : 0;
                html += `
                    <div class="summary-item">
                        <div class="summary-category">
                            <div class="category-color" style="background-color: ${item.category_color}"></div>
                            <span>${item.category_name || 'Uncategorized'}</span>
                        </div>
                        <div>
                            <strong>$${parseFloat(item.total_amount).toFixed(2)}</strong>
                            <small>(${percentage}%)</small>
                        </div>
                    </div>
                `;
            });
            
            this.monthlySummary.innerHTML = html;
        } catch (error) {
            console.error('Error loading monthly summary:', error);
            this.monthlySummary.innerHTML = '<p>Error loading summary</p>';
        }
    }



    showSuccess(message) {
        this.showNotification(message, 'success');
    }

    showError(message) {
        this.showNotification(message, 'error');
    }

    showNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
            <span>${message}</span>
        `;
        
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#28a745' : '#dc3545'};
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            display: flex;
            align-items: center;
            gap: 10px;
            z-index: 10000;
            animation: slideIn 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// Initialize the application
const expenseTracker = new ExpenseTracker();

// Add CSS for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
