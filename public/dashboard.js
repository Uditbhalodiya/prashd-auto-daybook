console.log('Dashboard.js loading...');

// Global variables
let currentPage = 1;
let currentTab = 'transactions';
let transactionsData = [];
let currentReportData = null;
let filteredReportData = null;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    console.log('Dashboard DOM loaded');
    checkAuth();
    setupEventListeners();
    loadDashboardStats();
    loadTransactions();
    loadOutstandingBalances();
    
    // Set default date range to current month
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    
    document.getElementById('reportStartDate').value = startOfMonth.toISOString().split('T')[0];
    document.getElementById('reportEndDate').value = endOfMonth.toISOString().split('T')[0];
});

// Check authentication
function checkAuth() {
    const token = localStorage.getItem('authToken');
    if (!token) {
        window.location.href = '/login';
        return;
    }
    loadUserInfo();
}

// Load user information
async function loadUserInfo() {
    try {
        const token = localStorage.getItem('authToken');
        const response = await fetch(`${API_BASE_URL}/api/auth/profile`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.ok) {
            const data = await response.json();
            currentUser = data.user;
            document.getElementById('userName').textContent = currentUser.fullName || currentUser.username;
            document.getElementById('userFullName').textContent = currentUser.fullName || currentUser.username;
            document.getElementById('userEmail').textContent = currentUser.email || '';
        }
    } catch (error) {
        console.error('Error loading user info:', error);
    }
}

// Setup event listeners
function setupEventListeners() {
    // Form submissions
    const addTransactionForm = document.getElementById('addTransactionForm');
    const editTransactionForm = document.getElementById('editTransactionForm');
    const profileForm = document.getElementById('profileForm');
    const changePasswordForm = document.getElementById('changePasswordForm');
    
    if (addTransactionForm) addTransactionForm.addEventListener('submit', handleAddTransaction);
    if (editTransactionForm) editTransactionForm.addEventListener('submit', handleEditTransaction);
    if (profileForm) profileForm.addEventListener('submit', handleUpdateProfile);
    if (changePasswordForm) changePasswordForm.addEventListener('submit', handleChangePassword);
    
    // Search inputs
    const transactionSearch = document.getElementById('transactionSearch');
    
    if (transactionSearch) transactionSearch.addEventListener('input', debounce(filterTransactions, 300));
    
    // Modal and dropdown close on outside click
    window.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            event.target.style.display = 'none';
        }

        const userMenu = document.querySelector('.user-menu');
        const userDropdown = document.getElementById('userDropdown');
        if (userDropdown && userMenu && !userMenu.contains(event.target)) {
            userDropdown.style.display = 'none';
        }
    });
}

// Global functions for onclick handlers
window.openAddTransactionModal = function() {
    console.log('openAddTransactionModal called');
    const modal = document.getElementById('addTransactionModal');
    if (modal) {
        modal.style.display = 'block';
        const dateInput = document.getElementById('transactionDate');
        if (dateInput) {
            dateInput.value = new Date().toISOString().slice(0, 16);
        }
    }
};

window.closeModal = function(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
    }
};

window.toggleUserMenu = function() {
    const dropdown = document.getElementById('userDropdown');
    if (dropdown) {
        dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
    }
};

window.openProfileModal = function() {
    const modal = document.getElementById('profileModal');
    if (modal) {
        const profileFullName = document.getElementById('profileFullName');
        const profileBusinessName = document.getElementById('profileBusinessName');
        const profilePhone = document.getElementById('profilePhone');

        if (currentUser) {
            if (profileFullName) profileFullName.value = currentUser.fullName || '';
            if (profileBusinessName) profileBusinessName.value = currentUser.businessName || '';
            if (profilePhone) profilePhone.value = currentUser.phone || '';
        }
        modal.style.display = 'block';
    }
};

window.openChangePasswordModal = function() {
    const modal = document.getElementById('changePasswordModal');
    if (modal) {
        document.getElementById('changePasswordForm').reset();
        modal.style.display = 'block';
    }
};

window.showTab = function(tabName) {
    console.log('showTab called with:', tabName);
    
    // Hide all tab contents
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Remove active class from all tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected tab content
    const selectedTab = document.getElementById(`${tabName}-tab`);
    if (selectedTab) {
        selectedTab.classList.add('active');
    }
    
    // Add active class to clicked button
    if (typeof event !== 'undefined' && event.target) {
        event.target.classList.add('active');
    }
    
    currentTab = tabName;
    
    // Load data based on tab
    if (tabName === 'transactions') {
        loadTransactions();
    } else if (tabName === 'reports') {
        loadOutstandingBalances();
        loadRecentActivity();
    }
};

window.filterTransactions = async function() {
    console.log('filterTransactions called');
    try {
        const search = document.getElementById('transactionSearch').value;
        const type = document.getElementById('transactionType').value;
        const startDate = document.getElementById('startDate').value;
        const endDate = document.getElementById('endDate').value;
        
        const searchParams = new URLSearchParams({
            page: 1,
            limit: 50
        });
        
        if (search) searchParams.append('customerName', search);
        if (type) searchParams.append('type', type);
        if (startDate) searchParams.append('startDate', startDate);
        if (endDate) searchParams.append('endDate', endDate);
        
        const token = localStorage.getItem('authToken');
        const response = await fetch(`${API_BASE_URL}/api/transactions?${searchParams}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        
        transactionsData = data;
        renderTransactionsTable(data.transactions);
        renderPagination(data, 'transactionsPagination', loadTransactions);
        
    } catch (error) {
        console.error('Error filtering transactions:', error);
        showMessage('Error filtering transactions', 'error');
    }
};

window.editTransaction = async function(transactionId) {
    console.log('editTransaction called with:', transactionId);
    try {
        const token = localStorage.getItem('authToken');
        const response = await fetch(`${API_BASE_URL}/api/transactions/${transactionId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const transaction = await response.json();
        
        // Populate the edit form
        document.getElementById('editTransactionId').value = transaction._id;
        document.getElementById('editCustomerName').value = transaction.customerName;
        document.getElementById('editCustomerPhone').value = transaction.customerPhone || '';
        document.getElementById('editTransactionType').value = transaction.type;
        document.getElementById('editAmount').value = transaction.amount;
        document.getElementById('editDescription').value = transaction.description || '';
        document.getElementById('editPaymentMethod').value = transaction.paymentMethod || 'cash';
        
        // Format date for datetime-local input
        const date = new Date(transaction.date);
        const localDateTime = new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
        document.getElementById('editTransactionDate').value = localDateTime;
        
        // Show the modal
        document.getElementById('editTransactionModal').style.display = 'block';
        
    } catch (error) {
        console.error('Error loading transaction for edit:', error);
        showMessage('Error loading transaction', 'error');
    }
};

window.deleteTransaction = async function(transactionId) {
    if (!confirm('Are you sure you want to delete this transaction?')) {
        return;
    }
    
    try {
        const token = localStorage.getItem('authToken');
        const response = await fetch(`${API_BASE_URL}/api/transactions/${transactionId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.ok) {
            showMessage('Transaction deleted successfully!', 'success');
            loadTransactions();
            loadDashboardStats();
        } else {
            const error = await response.json();
            showMessage(error.message || 'Error deleting transaction', 'error');
        }
    } catch (error) {
        console.error('Error deleting transaction:', error);
        showMessage('Error deleting transaction', 'error');
    }
};

window.handleLogout = async function() {
    console.log('handleLogout called');
    try {
        const token = localStorage.getItem('authToken');
        if (token) {
            await fetch(`${API_BASE_URL}/api/auth/logout`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });
        }
    } catch (error) {
        console.error('Logout error:', error);
    } finally {
        localStorage.removeItem('authToken');
        window.location.href = '/login';
    }
};

// Dashboard Statistics
async function loadDashboardStats() {
    try {
        const token = localStorage.getItem('authToken');
        const response = await fetch(`${API_BASE_URL}/api/transactions/stats/summary`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const stats = await response.json();
        
        document.getElementById('totalCredit').textContent = formatCurrency(stats.totalCredit);
        document.getElementById('totalDebit').textContent = formatCurrency(stats.totalDebit);
        document.getElementById('netAmount').textContent = formatCurrency(stats.netAmount);
        document.getElementById('totalTransactions').textContent = stats.totalTransactions;
        
        // Color code the net amount
        const netAmountElement = document.getElementById('netAmount');
        if (stats.netAmount > 0) {
            netAmountElement.style.color = '#28a745';
        } else if (stats.netAmount < 0) {
            netAmountElement.style.color = '#dc3545';
        } else {
            netAmountElement.style.color = '#6c757d';
        }
    } catch (error) {
        console.error('Error loading dashboard stats:', error);
        showMessage('Error loading dashboard statistics', 'error');
    }
}

// Transactions Management
async function loadTransactions(page = 1) {
    try {
        showLoading('transactionsTableBody');
        
        const searchParams = new URLSearchParams({
            page: page,
            limit: 50
        });
        
        const token = localStorage.getItem('authToken');
        const response = await fetch(`${API_BASE_URL}/api/transactions?${searchParams}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        
        transactionsData = data;
        renderTransactionsTable(data.transactions);
        renderPagination(data, 'transactionsPagination', loadTransactions);
        
    } catch (error) {
        console.error('Error loading transactions:', error);
        showMessage('Error loading transactions', 'error');
        showEmptyState('transactionsTableBody', 'No transactions found', 'fas fa-exchange-alt');
    }
}

function renderTransactionsTable(transactions) {
    const tbody = document.getElementById('transactionsTableBody');
    
    if (!transactions || transactions.length === 0) {
        showEmptyState('transactionsTableBody', 'No transactions found', 'fas fa-exchange-alt');
        return;
    }
    
    tbody.innerHTML = transactions.map(transaction => `
        <tr>
            <td>${formatDate(transaction.date)}</td>
            <td>
                <strong>${transaction.customerName}</strong>
                ${transaction.customerPhone ? `<br><small>${transaction.customerPhone}</small>` : ''}
            </td>
            <td>
                <span class="type-badge ${transaction.type}">
                    ${transaction.type.toUpperCase()}
                </span>
            </td>
            <td class="amount ${transaction.type}">
                ${transaction.type === 'credit' ? '+' : '-'}${formatCurrency(transaction.amount)}
            </td>
            <td>${transaction.description || '-'}</td>
            <td>
                <span class="type-badge ${transaction.paymentMethod}">
                    ${transaction.paymentMethod.toUpperCase()}
                </span>
            </td>
            <td>
                <button class="btn btn-edit" onclick="editTransaction('${transaction._id}')">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn btn-danger" onclick="deleteTransaction('${transaction._id}')">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </td>
        </tr>
    `).join('');
}

// Reports
async function loadOutstandingBalances() {
    try {
        const container = document.getElementById('outstandingBalances');
        if (!container) return;
        
        showLoading('outstandingBalances');
        
        // Since we removed customers, we'll show a message instead
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-info-circle"></i>
                <p>Customer management has been removed from this application.</p>
            </div>
        `;
        
    } catch (error) {
        console.error('Error loading outstanding balances:', error);
        showEmptyState('outstandingBalances', 'Error loading data', 'fas fa-exclamation-triangle');
    }
}

async function loadRecentActivity() {
    try {
        const container = document.getElementById('recentActivity');
        if (!container) {
            return; // Exit if the element doesn't exist on the page
        }

        const token = localStorage.getItem('authToken');
        if (!token) {
            window.location.href = '/login';
            return;
        }

        const response = await fetch(`${API_BASE_URL}/api/transactions/recent`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!response.ok) {
            const errorData = await response.json();
            container.innerHTML = `<p style='color:red;'>${errorData.message || 'Error loading recent activity'}</p>`;
            return;
        }
        const data = await response.json();

        if (Array.isArray(data) && data.length > 0) {
            container.innerHTML = data.map(transaction => `
                <div class="activity-item">
                    <div class="activity-header">
                        <strong>${transaction.customerName}</strong>
                        <span class="amount ${transaction.type}">
                            ${transaction.type === 'credit' ? '+' : '-'}${formatCurrency(transaction.amount)}
                        </span>
                    </div>
                    <small>${formatDate(transaction.date)}</small>
                </div>
            `).join('');
        } else {
            container.innerHTML = '<p>No recent activity</p>';
        }
    } catch (error) {
        console.error('Error loading recent activity:', error);
        const container = document.getElementById('recentActivity');
        if (container) container.innerHTML = `<p style='color:red;'>Error loading recent activity</p>`;
    }
}

// Global functions for report buttons
window.generateTodayReport = function() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('reportStartDate').value = today;
    document.getElementById('reportEndDate').value = today;
    generateDateRangeReport();
};

window.generateWeekReport = function() {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    
    document.getElementById('reportStartDate').value = startOfWeek.toISOString().split('T')[0];
    document.getElementById('reportEndDate').value = today.toISOString().split('T')[0];
    generateDateRangeReport();
};

window.generateMonthReport = function() {
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    
    document.getElementById('reportStartDate').value = startOfMonth.toISOString().split('T')[0];
    document.getElementById('reportEndDate').value = today.toISOString().split('T')[0];
    generateDateRangeReport();
};

window.generateLastMonthReport = function() {
    const today = new Date();
    const startOfLastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const endOfLastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
    
    document.getElementById('reportStartDate').value = startOfLastMonth.toISOString().split('T')[0];
    document.getElementById('reportEndDate').value = endOfLastMonth.toISOString().split('T')[0];
    generateDateRangeReport();
};

window.generateYearReport = function() {
    const today = new Date();
    const startOfYear = new Date(today.getFullYear(), 0, 1);
    
    document.getElementById('reportStartDate').value = startOfYear.toISOString().split('T')[0];
    document.getElementById('reportEndDate').value = today.toISOString().split('T')[0];
    generateDateRangeReport();
};

window.generateDateRangeReport = async function() {
    const startDate = document.getElementById('reportStartDate').value;
    const endDate = document.getElementById('reportEndDate').value;
    
    if (!startDate || !endDate) {
        showMessage('Please select both start and end dates', 'error');
        return;
    }
    
    if (startDate > endDate) {
        showMessage('Start date cannot be after end date', 'error');
        return;
    }
    
    try {
        showLoading('detailedReportTransactions');
        const token = localStorage.getItem('authToken');
        const response = await fetch(`${API_BASE_URL}/api/transactions/report?startDate=${startDate}&endDate=${endDate}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.ok) {
            const data = await response.json();
            currentReportData = data;
            filteredReportData = data;
            displayReportSummary(data);
            displayDetailedTransactions(data.transactions);
            document.getElementById('reportSummary').style.display = 'block';
            document.getElementById('reportFilters').style.display = 'block';
            document.getElementById('downloadPdfBtn').disabled = false;
            document.getElementById('exportExcelBtn').disabled = false;
        } else {
            const error = await response.json();
            showMessage(error.message || 'Error generating report', 'error');
        }
    } catch (error) {
        console.error('Error generating report:', error);
        showMessage('Error generating report', 'error');
    }
};

window.filterReportTransactions = function() {
    if (!currentReportData) {
        showMessage('Please generate a report first', 'error');
        return;
    }
    
    const search = document.getElementById('reportSearch').value.toLowerCase();
    const type = document.getElementById('reportType').value;
    const paymentMethod = document.getElementById('reportPaymentMethod').value;
    
    let filteredTransactions = currentReportData.transactions.filter(transaction => {
        const matchesSearch = !search || transaction.customerName.toLowerCase().includes(search);
        const matchesType = !type || transaction.type === type;
        const matchesPaymentMethod = !paymentMethod || transaction.paymentMethod === paymentMethod;
        
        return matchesSearch && matchesType && matchesPaymentMethod;
    });
    
    filteredReportData = {
        ...currentReportData,
        transactions: filteredTransactions,
        summary: {
            ...currentReportData.summary,
            transactionCount: filteredTransactions.length
        }
    };
    
    displayDetailedTransactions(filteredTransactions);
    showMessage(`Filtered to ${filteredTransactions.length} transactions`, 'success');
};

window.clearReportFilters = function() {
    document.getElementById('reportSearch').value = '';
    document.getElementById('reportType').value = '';
    document.getElementById('reportPaymentMethod').value = '';
    
    if (currentReportData) {
        filteredReportData = currentReportData;
        displayDetailedTransactions(currentReportData.transactions);
        showMessage('Filters cleared', 'success');
    }
};

window.downloadPDFReport = async function() {
    if (!currentReportData) {
        showMessage('Please generate a report first', 'error');
        return;
    }
    
    try {
        const token = localStorage.getItem('authToken');
        const startDate = document.getElementById('reportStartDate').value;
        const endDate = document.getElementById('reportEndDate').value;
        
        // Use filtered data if available
        const dataToExport = filteredReportData || currentReportData;
        
        const response = await fetch(`${API_BASE_URL}/api/transactions/report/pdf?startDate=${startDate}&endDate=${endDate}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                transactions: dataToExport.transactions,
                summary: dataToExport.summary
            })
        });
        
        if (response.ok) {
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `Prashd_Auto_Report_${startDate}_to_${endDate}.pdf`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            showMessage('PDF report downloaded successfully!', 'success');
        } else {
            const error = await response.json();
            showMessage(error.message || 'Error downloading PDF', 'error');
        }
    } catch (error) {
        console.error('Error downloading PDF:', error);
        showMessage('Error downloading PDF', 'error');
    }
};

window.exportToExcel = function() {
    if (!currentReportData) {
        showMessage('Please generate a report first', 'error');
        return;
    }
    
    try {
        const dataToExport = filteredReportData || currentReportData;
        const startDate = document.getElementById('reportStartDate').value;
        const endDate = document.getElementById('reportEndDate').value;
        
        // Create CSV content
        const headers = ['Date', 'Customer Name', 'Type', 'Amount', 'Description', 'Payment Method'];
        const csvContent = [
            headers.join(','),
            ...dataToExport.transactions.map(transaction => [
                formatDate(transaction.date),
                `"${transaction.customerName}"`,
                transaction.type,
                transaction.amount,
                `"${transaction.description || ''}"`,
                transaction.paymentMethod || ''
            ].join(','))
        ].join('\n');
        
        // Create and download file
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Prashd_Auto_Report_${startDate}_to_${endDate}.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        showMessage('Excel report exported successfully!', 'success');
    } catch (error) {
        console.error('Error exporting Excel:', error);
        showMessage('Error exporting Excel', 'error');
    }
};

function displayReportSummary(data) {
    document.getElementById('reportTotalCredit').textContent = formatCurrency(data.summary.totalCredit);
    document.getElementById('reportTotalDebit').textContent = formatCurrency(data.summary.totalDebit);
    document.getElementById('reportNetBalance').textContent = formatCurrency(data.summary.netBalance);
    document.getElementById('reportTransactionCount').textContent = data.summary.transactionCount;
    
    // Color code the net balance
    const netBalanceElement = document.getElementById('reportNetBalance');
    if (data.summary.netBalance > 0) {
        netBalanceElement.style.color = '#28a745';
    } else if (data.summary.netBalance < 0) {
        netBalanceElement.style.color = '#dc3545';
    } else {
        netBalanceElement.style.color = '#6c757d';
    }
}

function displayDetailedTransactions(transactions) {
    const container = document.getElementById('detailedReportTransactions');
    
    if (!transactions || transactions.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-file-alt"></i>
                <h3>No Transactions Found</h3>
                <p>No transactions found for the selected date range and filters.</p>
            </div>
        `;
        return;
    }
    
    const tableHTML = `
        <div class="table-container">
            <table class="detailed-report-table">
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Customer</th>
                        <th>Type</th>
                        <th>Amount</th>
                        <th>Description</th>
                        <th>Payment Method</th>
                    </tr>
                </thead>
                <tbody>
                    ${transactions.map(transaction => `
                        <tr>
                            <td>${formatDate(transaction.date)}</td>
                            <td>
                                <div class="customer-info">
                                    <strong>${transaction.customerName}</strong>
                                    ${transaction.customerPhone ? `<br><small>${transaction.customerPhone}</small>` : ''}
                                </div>
                            </td>
                            <td>
                                <span class="type-badge ${transaction.type}">
                                    <i class="fas fa-${transaction.type === 'credit' ? 'arrow-up' : 'arrow-down'}"></i>
                                    ${transaction.type === 'credit' ? 'Credit' : 'Debit'}
                                </span>
                            </td>
                            <td>
                                <span class="amount ${transaction.type}">
                                    ₹${transaction.amount.toLocaleString('en-IN')}
                                </span>
                            </td>
                            <td>
                                <div class="description-cell">
                                    ${transaction.description || '<em>No description</em>'}
                                </div>
                            </td>
                            <td>
                                <span class="payment-method">
                                    <i class="fas fa-${getPaymentMethodIcon(transaction.paymentMethod)}"></i>
                                    ${formatPaymentMethod(transaction.paymentMethod)}
                                </span>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
        <div class="table-footer">
            <p>Showing ${transactions.length} transaction${transactions.length !== 1 ? 's' : ''}</p>
        </div>
    `;
    
    container.innerHTML = tableHTML;
}

function getPaymentMethodIcon(method) {
    const icons = {
        'cash': 'money-bill-wave',
        'bank': 'university',
        'upi': 'mobile-alt',
        'card': 'credit-card',
        'other': 'ellipsis-h'
    };
    return icons[method] || 'ellipsis-h';
}

function formatPaymentMethod(method) {
    if (!method) return 'Not specified';
    return method.charAt(0).toUpperCase() + method.slice(1);
}

// Form Handlers
async function handleAddTransaction(event) {
    event.preventDefault();
    
    try {
        const formData = new FormData(event.target);
        const transactionData = Object.fromEntries(formData.entries());
        
        // Set default date if not provided
        if (!transactionData.date) {
            transactionData.date = new Date().toISOString();
        }
        
        const token = localStorage.getItem('authToken');
        const response = await fetch(`${API_BASE_URL}/api/transactions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(transactionData)
        });
        
        if (response.ok) {
            const transaction = await response.json();
            showMessage('Transaction added successfully!', 'success');
            closeModal('addTransactionModal');
            loadDashboardStats();
            loadTransactions();
        } else {
            const error = await response.json();
            showMessage(error.message || 'Error adding transaction', 'error');
        }
    } catch (error) {
        console.error('Error adding transaction:', error);
        showMessage('Error adding transaction', 'error');
    }
}

async function handleEditTransaction(event) {
    event.preventDefault();
    
    try {
        const formData = new FormData(event.target);
        const transactionData = Object.fromEntries(formData.entries());
        const transactionId = document.getElementById('editTransactionId').value;
        
        const token = localStorage.getItem('authToken');
        const response = await fetch(`${API_BASE_URL}/api/transactions/${transactionId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(transactionData)
        });
        
        if (response.ok) {
            const transaction = await response.json();
            showMessage('Transaction updated successfully!', 'success');
            closeModal('editTransactionModal');
            loadDashboardStats();
            loadTransactions();
        } else {
            const error = await response.json();
            showMessage(error.message || 'Error updating transaction', 'error');
        }
    } catch (error) {
        console.error('Error updating transaction:', error);
        showMessage('Error updating transaction', 'error');
    }
}

async function handleUpdateProfile(event) {
    event.preventDefault();
    try {
        const formData = new FormData(event.target);
        const profileData = Object.fromEntries(formData.entries());
        const token = localStorage.getItem('authToken');

        const response = await fetch(`${API_BASE_URL}/api/auth/profile`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(profileData)
        });

        if (response.ok) {
            showMessage('Profile updated successfully!', 'success');
            closeModal('profileModal');
            await loadUserInfo(); // Reload user info to reflect changes
        } else {
            const error = await response.json();
            showMessage(error.message || 'Error updating profile', 'error');
        }
    } catch (error) {
        console.error('Error updating profile:', error);
        showMessage('Error updating profile', 'error');
    }
}

async function handleChangePassword(event) {
    event.preventDefault();
    try {
        const formData = new FormData(event.target);
        const passwordData = Object.fromEntries(formData.entries());

        if (passwordData.newPassword !== passwordData.confirmNewPassword) {
            showMessage('New passwords do not match', 'error');
            return;
        }

        const token = localStorage.getItem('authToken');
        const response = await fetch(`${API_BASE_URL}/api/auth/change-password`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword
            })
        });

        if (response.ok) {
            showMessage('Password changed successfully!', 'success');
            closeModal('changePasswordModal');
        } else {
            const error = await response.json();
            showMessage(error.message || 'Error changing password', 'error');
        }
    } catch (error) {
        console.error('Error changing password:', error);
        showMessage('Error changing password', 'error');
    }
}

// Utility Functions
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2
    }).format(amount);
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function showMessage(message, type) {
    // Create message element
    const messageDiv = document.createElement('div');
    messageDiv.className = `message message-${type}`;
    messageDiv.textContent = message;
    
    // Add to page
    document.body.appendChild(messageDiv);
    
    // Remove after 3 seconds
    setTimeout(() => {
        messageDiv.remove();
    }, 3000);
}

function showLoading(containerId) {
    const container = document.getElementById(containerId);
    if (container) {
        container.innerHTML = '<tr><td colspan="7" class="loading">Loading...</td></tr>';
    }
}

function showEmptyState(containerId, message, icon) {
    const container = document.getElementById(containerId);
    if (container) {
        container.innerHTML = `
            <tr>
                <td colspan="7" class="empty-state">
                    <i class="${icon}"></i>
                    <p>${message}</p>
                </td>
            </tr>
        `;
    }
}

function renderPagination(data, containerId, loadFunction) {
    const container = document.getElementById(containerId);
    if (!container || !data.pagination) return;
    
    const { currentPage, totalPages, hasNextPage, hasPrevPage } = data.pagination;
    
    let paginationHTML = '<div class="pagination-controls">';
    
    if (hasPrevPage) {
        paginationHTML += `<button class="btn btn-secondary" onclick="${loadFunction.name}(${currentPage - 1})">Previous</button>`;
    }
    
    paginationHTML += `<span class="page-info">Page ${currentPage} of ${totalPages}</span>`;
    
    if (hasNextPage) {
        paginationHTML += `<button class="btn btn-secondary" onclick="${loadFunction.name}(${currentPage + 1})">Next</button>`;
    }
    
    paginationHTML += '</div>';
    container.innerHTML = paginationHTML;
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
} 