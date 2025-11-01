// ==================== Global Variables ====================
let currentUser = null;
let currentAccount = null;

// ==================== Data Management ====================

// Initialize sample data if localStorage is empty
function initializeSampleData() {
    const users = getData('bankUsers');
    if (!users || users.length === 0) {
        // Create sample admin
        const adminUser = {
            id: generateId(),
            username: 'admin',
            email: 'admin@bank.com',
            password: hashPassword('admin123'),
            role: 'admin',
            fullName: 'Admin User',
            phone: '1234567890',
            address: 'Bank Headquarters'
        };

        // Create sample customer
        const customerUser = {
            id: generateId(),
            username: 'customer1',
            email: 'customer1@bank.com',
            password: hashPassword('customer123'),
            role: 'customer',
            fullName: 'John Doe',
            phone: '9876543210',
            address: '123 Main Street'
        };

        // Create sample accounts
        const adminAccount = null; // Admins don't have accounts
        const customerAccount = {
            id: generateId(),
            userId: customerUser.id,
            accountNumber: 'ACC001234567',
            balance: 50000.00,
            accountType: 'Savings',
            ifsc: 'BANK0001234',
            branch: 'Main Branch',
            status: 'active'
        };

        // Create sample transactions
        const sampleTransactions = [
            {
                id: generateId(),
                accountId: customerAccount.id,
                type: 'deposit',
                description: 'Initial Deposit',
                amount: 50000.00,
                balance: 50000.00,
                timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
                status: 'completed'
            },
            {
                id: generateId(),
                accountId: customerAccount.id,
                type: 'withdrawal',
                description: 'ATM Withdrawal',
                amount: -5000.00,
                balance: 45000.00,
                timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
                status: 'completed'
            },
            {
                id: generateId(),
                accountId: customerAccount.id,
                type: 'bill',
                description: 'Electricity Bill Payment',
                amount: -1500.00,
                balance: 43500.00,
                timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
                status: 'completed'
            }
        ];

        // Create sample loans
        const sampleLoan = {
            id: generateId(),
            userId: customerUser.id,
            accountId: customerAccount.id,
            loanType: 'personal',
            amount: 100000,
            tenure: 36,
            interestRate: 12.5,
            purpose: 'Home renovation',
            status: 'approved',
            appliedDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
            approvedDate: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString(),
            monthlyEMI: 3347.12,
            remainingAmount: 85000
        };

        saveData('bankUsers', [adminUser, customerUser]);
        saveData('bankAccounts', [customerAccount]);
        saveData('bankTransactions', sampleTransactions);
        saveData('bankLoans', [sampleLoan]);
        saveData('bankBills', []);
    }
}

// Data helper functions
function getData(key) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function hashPassword(password) {
    // Simple hash for demo purposes (not secure for production)
    return btoa(password).split('').reverse().join('');
}

function verifyPassword(password, hash) {
    return hashPassword(password) === hash;
}

// ==================== Authentication ====================

function checkSession() {
    const session = getData('bankSession');
    if (session && session.userId) {
        const users = getData('bankUsers');
        const user = users.find(u => u.id === session.userId);
        if (user) {
            currentUser = user;
            if (user.role === 'customer') {
                const accounts = getData('bankAccounts');
                currentAccount = accounts.find(a => a.userId === user.id);
            }
            showDashboard();
            return true;
        }
    }
    showLogin();
    return false;
}

function login(username, password) {
    const users = getData('bankUsers');
    const user = users.find(u => (u.username === username || u.email === username));
    
    if (user && verifyPassword(password, user.password)) {
        currentUser = user;
        if (user.role === 'customer') {
            const accounts = getData('bankAccounts');
            currentAccount = accounts.find(a => a.userId === user.id);
        }
        
        // Create session
        saveData('bankSession', {
            userId: user.id,
            role: user.role,
            loginTime: new Date().toISOString()
        });
        
        showDashboard();
        showToast('Login successful!', 'success');
        return true;
    }
    return false;
}

function logout() {
    console.log('Logout function called'); // Debug log
    
    // Clear session data
    currentUser = null;
    currentAccount = null;
    localStorage.removeItem('bankSession');
    
    // Hide all pages and show login
    hideAllPages();
    document.getElementById('loginPage').style.display = 'flex';
    
    // Clear any form data
    if (document.getElementById('loginForm')) {
        document.getElementById('loginForm').reset();
    }
    
    showToast('Logged out successfully', 'success');
}

function register(userData) {
    const users = getData('bankUsers');
    
    // Check if username or email already exists
    if (users.some(u => u.username === userData.username || u.email === userData.email)) {
        return { success: false, message: 'Username or email already exists' };
    }
    
    const newUser = {
        id: generateId(),
        username: userData.username,
        email: userData.email,
        password: hashPassword(userData.password),
        role: 'customer',
        fullName: userData.fullName,
        phone: userData.phone,
        address: userData.address || ''
    };
    
    // Create account for new user
    const newAccount = {
        id: generateId(),
        userId: newUser.id,
        accountNumber: 'ACC' + Date.now().toString().slice(-10),
        balance: 0.00,
        accountType: 'Savings',
        ifsc: 'BANK0001234',
        branch: 'Main Branch',
        status: 'active'
    };
    
    users.push(newUser);
    const accounts = getData('bankAccounts');
    accounts.push(newAccount);
    
    saveData('bankUsers', users);
    saveData('bankAccounts', accounts);
    
    return { success: true, message: 'Registration successful!' };
}

// ==================== Page Navigation ====================

function showLogin() {
    hideAllPages();
    document.getElementById('loginPage').style.display = 'flex';
}

function showRegister() {
    hideAllPages();
    document.getElementById('registerPage').style.display = 'flex';
}

function showForgotPassword() {
    hideAllPages();
    document.getElementById('forgotPasswordPage').style.display = 'flex';
}

function showDashboard() {
    hideAllPages();
    if (currentUser.role === 'customer') {
        document.getElementById('customerDashboard').style.display = 'block';
        loadCustomerDashboard();
    } else {
        document.getElementById('adminDashboard').style.display = 'block';
        loadAdminDashboard();
    }
}

function hideAllPages() {
    document.querySelectorAll('.page').forEach(page => {
        page.style.display = 'none';
    });
}

function navigateTo(page) {
    // Check if user is logged in
    if (!currentUser) {
        showToast('Please login first', 'warning');
        showLogin();
        return;
    }
    
    // Hide all content sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.style.display = 'none';
    });
    
    // Show target section
    const targetSection = document.getElementById(page);
    if (targetSection) {
        targetSection.style.display = 'block';
    }
    
    // Update nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('data-page') === page) {
            link.classList.add('active');
        }
    });
    
    // Load section data
    if (currentUser.role === 'customer') {
        loadCustomerSection(page);
    } else if (currentUser.role === 'admin') {
        loadAdminSection(page);
    }
}

// ==================== Customer Functions ====================

function loadCustomerDashboard() {
    document.getElementById('customerUserName').textContent = currentUser.fullName || currentUser.username;
    document.getElementById('customerNameGreeting').textContent = currentUser.fullName || currentUser.username;
    document.getElementById('customerAccountNumber').textContent = `Account # ${currentAccount.accountNumber}`;
    document.getElementById('customerBalance').textContent = `₹${currentAccount.balance.toFixed(2)}`;
    
    // Update last login
    const session = getData('bankSession');
    if (session && session.loginTime) {
        const lastLogin = new Date(session.loginTime);
        const now = new Date();
        const diffDays = Math.floor((now - lastLogin) / (1000 * 60 * 60 * 24));
        if (diffDays === 0) {
            document.getElementById('customerLastLogin').textContent = 'Welcome back, your last login was today.';
        } else if (diffDays === 1) {
            document.getElementById('customerLastLogin').textContent = 'Welcome back, your last login was yesterday.';
        } else {
            document.getElementById('customerLastLogin').textContent = `Welcome back, your last login was ${diffDays} days ago.`;
        }
    }
    
    // Load recent transactions
    loadRecentTransactions();
    
    // Load notifications
    loadCustomerNotifications();
}

function loadCustomerSection(section) {
    switch(section) {
        case 'customer-account':
            loadAccountManagement();
            break;
        case 'customer-transactions':
            loadTransactionHistory();
            break;
        case 'customer-transfer':
            resetTransferForm();
            break;
        case 'customer-bills':
            loadRecentBills();
            break;
        case 'customer-loans':
            loadCustomerLoans();
            break;
        case 'customer-locator':
            // Location search functionality is already in HTML
            break;
    }
}

function searchLocation() {
    const searchTerm = document.getElementById('locatorSearch').value.toLowerCase();
    const locationResults = document.getElementById('locationResults');
    
    // Sample locations data
    const locations = [
        {
            name: 'Main Branch',
            address: '123 Bank Street, Downtown',
            phone: '+1-234-567-8900',
            hours: 'Mon-Fri: 9 AM - 5 PM',
            type: 'branch'
        },
        {
            name: 'ATM - Central Plaza',
            address: 'Central Plaza, Main Road',
            status: '24/7 Available',
            type: 'atm'
        },
        {
            name: 'North Branch',
            address: '456 North Avenue',
            phone: '+1-234-567-8901',
            hours: 'Mon-Fri: 9 AM - 5 PM, Sat: 10 AM - 2 PM',
            type: 'branch'
        },
        {
            name: 'ATM - Shopping Mall',
            address: '789 Shopping Mall, Second Floor',
            status: '24/7 Available',
            type: 'atm'
        }
    ];
    
    if (!searchTerm) {
        // Show all locations
        displayLocations(locations, locationResults);
        return;
    }
    
    // Filter locations based on search term
    const filtered = locations.filter(loc => 
        loc.name.toLowerCase().includes(searchTerm) ||
        loc.address.toLowerCase().includes(searchTerm)
    );
    
    displayLocations(filtered, locationResults);
}

function displayLocations(locations, container) {
    if (locations.length === 0) {
        container.innerHTML = '<p class="no-data">No locations found</p>';
        return;
    }
    
    container.innerHTML = locations.map(loc => {
        if (loc.type === 'atm') {
            return `
                <div class="location-card">
                    <h4>${loc.name}</h4>
                    <p><strong>Address:</strong> ${loc.address}</p>
                    <p><strong>Status:</strong> ${loc.status}</p>
                </div>
            `;
        } else {
            return `
                <div class="location-card">
                    <h4>${loc.name}</h4>
                    <p><strong>Address:</strong> ${loc.address}</p>
                    <p><strong>Phone:</strong> ${loc.phone}</p>
                    <p><strong>Hours:</strong> ${loc.hours}</p>
                </div>
            `;
        }
    }).join('');
}

function loadAccountManagement() {
    document.getElementById('customerName').value = currentUser.fullName;
    document.getElementById('customerEmail').value = currentUser.email;
    document.getElementById('customerPhone').value = currentUser.phone;
    document.getElementById('customerAddress').value = currentUser.address;
    
    document.getElementById('displayAccountNumber').textContent = currentAccount.accountNumber;
    document.getElementById('displayAccountType').textContent = currentAccount.accountType;
    document.getElementById('displayIFSC').textContent = currentAccount.ifsc;
    document.getElementById('displayBranch').textContent = currentAccount.branch;
}

function getTransactionIcon(type, description) {
    const desc = description.toLowerCase();
    if (desc.includes('mastercard') || desc.includes('card')) {
        return '<div class="transaction-icon mastercard">M</div>';
    } else if (desc.includes('google')) {
        return '<div class="transaction-icon google">G</div>';
    } else if (desc.includes('apple')) {
        return '<div class="transaction-icon apple">A</div>';
    } else if (type === 'deposit' || type === 'transfer') {
        return '<div class="transaction-icon" style="background: var(--accent-green);">+</div>';
    } else {
        return '<div class="transaction-icon" style="background: var(--accent-blue);">$</div>';
    }
}

function loadRecentTransactions() {
    const transactions = getData('bankTransactions');
    const accountTransactions = transactions
        .filter(t => t.accountId === currentAccount.id)
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
        .slice(0, 5);
    
    const container = document.getElementById('recentTransactions');
    if (accountTransactions.length === 0) {
        container.innerHTML = '<p class="no-data">No recent transactions</p>';
    } else {
        container.innerHTML = accountTransactions.map(t => {
            const date = new Date(t.timestamp);
            const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            const amountClass = t.amount > 0 ? 'positive' : 'negative';
            const amountSign = t.amount > 0 ? '+' : '';
            const icon = getTransactionIcon(t.type, t.description);
            return `
                <div class="transaction-item">
                    ${icon}
                    <div class="transaction-info" style="flex: 1;">
                        <div class="transaction-type">${t.type.charAt(0).toUpperCase() + t.type.slice(1)}</div>
                        <div class="transaction-desc">${t.description}</div>
                    </div>
                    <div style="text-align: right;">
                        <div class="transaction-amount ${amountClass}">
                            ${amountSign}₹${Math.abs(t.amount).toFixed(2)}
                        </div>
                        <div style="color: var(--text-secondary); font-size: 0.8rem; margin-top: 4px;">${dateStr}</div>
                    </div>
                </div>
            `;
        }).join('');
    }
}

function loadTransactionHistory() {
    const transactions = getData('bankTransactions');
    const accountTransactions = transactions
        .filter(t => t.accountId === currentAccount.id)
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    displayTransactions(accountTransactions, 'transactionsTableBody');
}

function filterTransactions() {
    const type = document.getElementById('transactionTypeFilter').value;
    const fromDate = document.getElementById('transactionDateFrom').value;
    const toDate = document.getElementById('transactionDateTo').value;
    
    let transactions = getData('bankTransactions');
    transactions = transactions.filter(t => t.accountId === currentAccount.id);
    
    if (type !== 'all') {
        transactions = transactions.filter(t => t.type === type);
    }
    
    if (fromDate) {
        transactions = transactions.filter(t => new Date(t.timestamp) >= new Date(fromDate));
    }
    
    if (toDate) {
        transactions = transactions.filter(t => new Date(t.timestamp) <= new Date(toDate + 'T23:59:59'));
    }
    
    transactions.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    displayTransactions(transactions, 'transactionsTableBody');
}

function displayTransactions(transactions, containerId) {
    const tbody = document.getElementById(containerId);
    if (transactions.length === 0) {
        const colSpan = containerId === 'transactionsTableBody' ? 6 : 5;
        tbody.innerHTML = `<tr><td colspan="${colSpan}" class="no-data">No transactions found</td></tr>`;
        return;
    }
    
    tbody.innerHTML = transactions.map(t => {
        const date = new Date(t.timestamp);
        const dateStr = date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const amountClass = t.amount > 0 ? 'positive' : 'negative';
        const amountSign = t.amount > 0 ? '+' : '';
        const status = t.status || 'completed';
        
        if (containerId === 'transactionsTableBody') {
            return `
                <tr>
                    <td>${currentAccount.accountNumber}</td>
                    <td>${dateStr}</td>
                    <td>${t.type.charAt(0).toUpperCase() + t.type.slice(1)}</td>
                    <td>${t.description}</td>
                    <td class="transaction-amount ${amountClass}">${amountSign}₹${Math.abs(t.amount).toFixed(2)}</td>
                    <td><span class="transaction-status ${status}">${status}</span></td>
                </tr>
            `;
        } else {
            return `
                <tr>
                    <td>${dateStr}</td>
                    <td>${t.type.charAt(0).toUpperCase() + t.type.slice(1)}</td>
                    <td>${t.description}</td>
                    <td class="transaction-amount ${amountClass}">${amountSign}₹${Math.abs(t.amount).toFixed(2)}</td>
                    <td>₹${t.balance.toFixed(2)}</td>
                </tr>
            `;
        }
    }).join('');
}

function resetTransferForm() {
    document.getElementById('transferForm').reset();
    document.getElementById('otpSection').style.display = 'none';
    document.getElementById('transferSubmitBtn').textContent = 'Initiate Transfer';
}

function initiateTransfer(formData) {
    const toAccount = formData.toAccount;
    const amount = parseFloat(formData.amount);
    
    // Validate amount
    if (amount <= 0) {
        showToast('Invalid amount', 'error');
        return false;
    }
    
    // Check balance
    if (currentAccount.balance < amount) {
        showToast('Insufficient balance', 'error');
        return false;
    }
    
    // Check if recipient account exists
    const accounts = getData('bankAccounts');
    const recipientAccount = accounts.find(a => a.accountNumber === toAccount);
    
    if (!recipientAccount) {
        showToast('Recipient account not found', 'error');
        return false;
    }
    
    // Show OTP section
    document.getElementById('otpSection').style.display = 'block';
    document.getElementById('transferSubmitBtn').textContent = 'Confirm Transfer';
    
    // Generate and store OTP (simulated)
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    sessionStorage.setItem('transferOTP', otp);
    showToast(`OTP sent: ${otp} (Demo - normally sent via email/SMS)`, 'success');
    
    return false; // Prevent form submission, wait for OTP
}

function confirmTransfer(formData) {
    const storedOTP = sessionStorage.getItem('transferOTP');
    const enteredOTP = formData.otp;
    
    if (enteredOTP !== storedOTP) {
        showToast('Invalid OTP', 'error');
        return false;
    }
    
    const toAccount = formData.toAccount;
    const amount = parseFloat(formData.amount);
    
    const accounts = getData('bankAccounts');
    const recipientAccount = accounts.find(a => a.accountNumber === toAccount);
    
    // Update balances
    currentAccount.balance -= amount;
    recipientAccount.balance += amount;
    
    // Create transactions
    const debitTransaction = {
        id: generateId(),
        accountId: currentAccount.id,
        type: 'transfer',
        description: `Transfer to ${formData.recipientName} (${toAccount})`,
        amount: -amount,
        balance: currentAccount.balance,
        timestamp: new Date().toISOString(),
        status: 'completed',
        recipientAccount: toAccount
    };
    
    const creditTransaction = {
        id: generateId(),
        accountId: recipientAccount.id,
        type: 'transfer',
        description: `Transfer from ${currentUser.fullName} (${currentAccount.accountNumber})`,
        amount: amount,
        balance: recipientAccount.balance,
        timestamp: new Date().toISOString(),
        status: 'completed',
        senderAccount: currentAccount.accountNumber
    };
    
    const transactions = getData('bankTransactions');
    transactions.push(debitTransaction, creditTransaction);
    
    saveData('bankAccounts', accounts);
    saveData('bankTransactions', transactions);
    
    sessionStorage.removeItem('transferOTP');
    showToast('Transfer completed successfully!', 'success');
    
    // Update dashboard
    loadCustomerDashboard();
    resetTransferForm();
    return true;
}

function processBillPayment(formData) {
    const amount = parseFloat(formData.amount);
    
    if (currentAccount.balance < amount) {
        showToast('Insufficient balance', 'error');
        return false;
    }
    
    currentAccount.balance -= amount;
    
    const transaction = {
        id: generateId(),
        accountId: currentAccount.id,
        type: 'bill',
        description: `${formData.category} - ${formData.provider} (${formData.accountNumber})`,
        amount: -amount,
        balance: currentAccount.balance,
        timestamp: new Date().toISOString(),
        status: 'completed'
    };
    
    const transactions = getData('bankTransactions');
    transactions.push(transaction);
    
    const accounts = getData('bankAccounts');
    const accountIndex = accounts.findIndex(a => a.id === currentAccount.id);
    accounts[accountIndex] = currentAccount;
    
    saveData('bankAccounts', accounts);
    saveData('bankTransactions', transactions);
    
    showToast('Bill payment successful!', 'success');
    document.getElementById('billPaymentForm').reset();
    loadRecentBills();
    loadCustomerDashboard();
    return true;
}

function loadRecentBills() {
    const transactions = getData('bankTransactions');
    const billTransactions = transactions
        .filter(t => t.accountId === currentAccount.id && t.type === 'bill')
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
        .slice(0, 5);
    
    const container = document.getElementById('recentBills');
    if (billTransactions.length === 0) {
        container.innerHTML = '<p class="no-data">No recent bill payments</p>';
    } else {
        container.innerHTML = billTransactions.map(t => {
            const date = new Date(t.timestamp).toLocaleDateString();
            return `
                <div class="transaction-item">
                    <div class="transaction-info">
                        <div class="transaction-type">Bill Payment</div>
                        <div class="transaction-desc">${t.description} - ${date}</div>
                    </div>
                    <div class="transaction-amount negative">-₹${Math.abs(t.amount).toFixed(2)}</div>
                </div>
            `;
        }).join('');
    }
}

function applyForLoan(formData) {
    const loan = {
        id: generateId(),
        userId: currentUser.id,
        accountId: currentAccount.id,
        loanType: formData.loanType,
        amount: parseFloat(formData.amount),
        tenure: parseInt(formData.tenure),
        purpose: formData.purpose,
        status: 'pending',
        appliedDate: new Date().toISOString(),
        interestRate: 12.5 // Default interest rate
    };
    
    const loans = getData('bankLoans');
    loans.push(loan);
    saveData('bankLoans', loans);
    
    showToast('Loan application submitted successfully!', 'success');
    document.getElementById('loanApplicationForm').reset();
    loadCustomerLoans();
    return true;
}

function loadCustomerLoans() {
    const loans = getData('bankLoans');
    const customerLoans = loans.filter(l => l.userId === currentUser.id);
    
    const container = document.getElementById('customerLoans');
    if (customerLoans.length === 0) {
        container.innerHTML = '<p class="no-data">No active loans</p>';
    } else {
        container.innerHTML = customerLoans.map(loan => {
            const statusClass = loan.status;
            const appliedDate = new Date(loan.appliedDate).toLocaleDateString();
            return `
                <div class="loan-item">
                    <h4>${loan.loanType.charAt(0).toUpperCase() + loan.loanType.slice(1)} Loan</h4>
                    <p><strong>Amount:</strong> ₹${loan.amount.toFixed(2)}</p>
                    <p><strong>Tenure:</strong> ${loan.tenure} months</p>
                    <p><strong>Status:</strong> <span class="loan-status ${statusClass}">${loan.status}</span></p>
                    <p><strong>Applied Date:</strong> ${appliedDate}</p>
                    ${loan.status === 'approved' ? `
                        <p><strong>Monthly EMI:</strong> ₹${loan.monthlyEMI?.toFixed(2) || 'N/A'}</p>
                        <p><strong>Remaining Amount:</strong> ₹${loan.remainingAmount?.toFixed(2) || loan.amount.toFixed(2)}</p>
                    ` : ''}
                </div>
            `;
        }).join('');
    }
}

function loadCustomerNotifications() {
    const notifications = [
        { message: 'Welcome to Bank Management System', date: new Date().toLocaleDateString() }
    ];
    
    const container = document.getElementById('customerNotifications');
    container.innerHTML = notifications.map(n => `
        <div class="notification-item">
            <p>${n.message}</p>
            <small>${n.date}</small>
        </div>
    `).join('');
}

// Admin function to view/edit customer details
function viewCustomerDetails(accountId) {
    const accounts = getData('bankAccounts');
    const account = accounts.find(a => a.id === accountId);
    
    if (!account) {
        showToast('Account not found', 'error');
        return;
    }
    
    const users = getData('bankUsers');
    const user = users.find(u => u.id === account.userId);
    
    if (!user) {
        showToast('User not found', 'error');
        return;
    }
    
    // Populate edit form
    document.getElementById('editCustomerId').value = account.id;
    document.getElementById('editCustomerName').value = user.fullName;
    document.getElementById('editCustomerEmail').value = user.email;
    document.getElementById('editCustomerPhone').value = user.phone;
    document.getElementById('editCustomerAddress').value = user.address || '';
    document.getElementById('editCustomerUsername').value = user.username;
    document.getElementById('editAccountStatus').value = account.status;
    
    // Show edit section and scroll to it
    const editSection = document.getElementById('editCustomerSection');
    editSection.style.display = 'block';
    editSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function closeEditCustomerSection() {
    document.getElementById('editCustomerSection').style.display = 'none';
    document.getElementById('adminEditCustomerForm').reset();
}

function updateCustomerDetails(formData) {
    const accountId = formData.accountId;
    const accounts = getData('bankAccounts');
    const accountIndex = accounts.findIndex(a => a.id === accountId);
    
    if (accountIndex === -1) {
        showToast('Account not found', 'error');
        return false;
    }
    
    const account = accounts[accountIndex];
    const users = getData('bankUsers');
    const userIndex = users.findIndex(u => u.id === account.userId);
    
    if (userIndex === -1) {
        showToast('User not found', 'error');
        return false;
    }
    
    // Update user information
    users[userIndex].fullName = formData.fullName;
    users[userIndex].email = formData.email;
    users[userIndex].phone = formData.phone;
    users[userIndex].address = formData.address;
    users[userIndex].username = formData.username;
    
    // Update account status
    account.status = formData.status;
    
    accounts[accountIndex] = account;
    
    saveData('bankUsers', users);
    saveData('bankAccounts', accounts);
    
    showToast('Customer information updated successfully!', 'success');
    closeEditCustomerSection();
    loadAllCustomers();
    return true;
}

// ==================== Admin Functions ====================

function loadAdminDashboard() {
    document.getElementById('adminUserName').textContent = currentUser.fullName || currentUser.username;
    
    // Load statistics
    const accounts = getData('bankAccounts');
    const transactions = getData('bankTransactions');
    const loans = getData('bankLoans');
    
    const today = new Date().toDateString();
    const todayTransactions = transactions.filter(t => new Date(t.timestamp).toDateString() === today);
    const pendingLoans = loans.filter(l => l.status === 'pending');
    
    const totalDeposits = transactions
        .filter(t => t.type === 'deposit')
        .reduce((sum, t) => sum + Math.abs(t.amount), 0);
    
    document.getElementById('adminTotalAccounts').textContent = accounts.length;
    document.getElementById('adminTransactionsToday').textContent = todayTransactions.length;
    document.getElementById('adminPendingLoans').textContent = pendingLoans.length;
    document.getElementById('adminTotalDeposits').textContent = `₹${totalDeposits.toFixed(2)}`;
    
    // Load recent transactions
    loadAdminRecentTransactions();
    
    // Load pending loans
    loadAdminPendingLoans();
}

function loadAdminSection(section) {
    switch(section) {
        case 'admin-customers':
            loadAllCustomers();
            break;
        case 'admin-fund-deposit':
            loadDepositAccounts();
            loadAdminRecentDeposits();
            break;
        case 'admin-fund-withdrawal':
            loadWithdrawalAccounts();
            loadAdminRecentWithdrawals();
            break;
        case 'admin-transactions':
            loadAllTransactions();
            loadCustomerFilter();
            break;
        case 'admin-loans':
            loadAllLoanApplications();
            loadLoanRepaymentOptions();
            loadLoanStatistics();
            break;
        case 'admin-statements':
            loadStatementAccounts();
            break;
    }
}

function loadAdminRecentTransactions() {
    const transactions = getData('bankTransactions');
    const recent = transactions
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
        .slice(0, 5);
    
    const container = document.getElementById('adminRecentTransactions');
    if (recent.length === 0) {
        container.innerHTML = '<p class="no-data">No recent transactions</p>';
    } else {
        const accounts = getData('bankAccounts');
        const users = getData('bankUsers');
        
        container.innerHTML = recent.map(t => {
            const account = accounts.find(a => a.id === t.accountId);
            const user = account ? users.find(u => u.id === account.userId) : null;
            const date = new Date(t.timestamp).toLocaleDateString();
            const amountClass = t.amount > 0 ? 'positive' : 'negative';
            const amountSign = t.amount > 0 ? '+' : '';
            
            return `
                <div class="transaction-item">
                    <div class="transaction-info">
                        <div class="transaction-type">${user ? user.fullName : 'Unknown'}</div>
                        <div class="transaction-desc">${t.description} - ${date}</div>
                    </div>
                    <div class="transaction-amount ${amountClass}">${amountSign}₹${Math.abs(t.amount).toFixed(2)}</div>
                </div>
            `;
        }).join('');
    }
}

function loadAdminPendingLoans() {
    const loans = getData('bankLoans');
    const pending = loans.filter(l => l.status === 'pending');
    
    const container = document.getElementById('adminPendingLoanList');
    if (pending.length === 0) {
        container.innerHTML = '<p class="no-data">No pending loans</p>';
    } else {
        const users = getData('bankUsers');
        container.innerHTML = pending.map(loan => {
            const user = users.find(u => u.id === loan.userId);
            const appliedDate = new Date(loan.appliedDate).toLocaleDateString();
            return `
                <div class="loan-item">
                    <h4>${loan.loanType.charAt(0).toUpperCase() + loan.loanType.slice(1)} Loan - ${user ? user.fullName : 'Unknown'}</h4>
                    <p><strong>Amount:</strong> ₹${loan.amount.toFixed(2)}</p>
                    <p><strong>Tenure:</strong> ${loan.tenure} months</p>
                    <p><strong>Applied Date:</strong> ${appliedDate}</p>
                    <div style="margin-top: 12px;">
                        <button class="btn btn-success btn-sm" onclick="approveLoan('${loan.id}')">Approve</button>
                        <button class="btn btn-danger btn-sm" onclick="rejectLoan('${loan.id}')">Reject</button>
                    </div>
                </div>
            `;
        }).join('');
    }
}

function loadAllCustomers() {
    const accounts = getData('bankAccounts');
    const users = getData('bankUsers');
    
    const tbody = document.getElementById('customersTableBody');
    if (!tbody) return;
    
    if (accounts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="no-data">No customers found</td></tr>';
        return;
    }
    
    tbody.innerHTML = accounts.map(account => {
        const user = users.find(u => u.id === account.userId);
        if (!user) return '';
        
        return `
            <tr>
                <td>${account.accountNumber}</td>
                <td>${user.fullName}</td>
                <td>${user.email}</td>
                <td>₹${account.balance.toFixed(2)}</td>
                <td><span class="loan-status ${account.status}">${account.status}</span></td>
                <td>
                    <button class="btn btn-secondary btn-sm" onclick="viewCustomerDetails('${account.id}')">✏️ Edit</button>
                    <button class="btn btn-danger btn-sm" onclick="deactivateAccount('${account.id}')">Deactivate</button>
                </td>
            </tr>
        `;
    }).join('');
}

function deactivateAccount(accountId) {
    if (!confirm('Are you sure you want to deactivate this customer account?')) {
        return;
    }
    
    const accounts = getData('bankAccounts');
    const accountIndex = accounts.findIndex(a => a.id === accountId);
    
    if (accountIndex !== -1) {
        accounts[accountIndex].status = 'inactive';
        saveData('bankAccounts', accounts);
        showToast('Account deactivated successfully', 'success');
        loadAllCustomers();
        loadAdminDashboard();
    } else {
        showToast('Account not found', 'error');
    }
}

function createCustomerAccount(formData) {
    const user = {
        id: generateId(),
        username: formData.username,
        email: formData.email,
        password: hashPassword(formData.password),
        role: 'customer',
        fullName: formData.fullName,
        phone: formData.phone,
        address: formData.address
    };
    
    const account = {
        id: generateId(),
        userId: user.id,
        accountNumber: 'ACC' + Date.now().toString().slice(-10),
        balance: 0.00,
        accountType: 'Savings',
        ifsc: 'BANK0001234',
        branch: 'Main Branch',
        status: 'active'
    };
    
    const users = getData('bankUsers');
    users.push(user);
    
    const accounts = getData('bankAccounts');
    accounts.push(account);
    
    saveData('bankUsers', users);
    saveData('bankAccounts', accounts);
    
    showToast('Customer account created successfully!', 'success');
    document.getElementById('adminCreateCustomerForm').reset();
    loadAllCustomers();
    loadAdminDashboard();
    return true;
}

function loadAllTransactions() {
    const transactions = getData('bankTransactions');
    displayAllTransactions(transactions);
}

function displayAllTransactions(transactions) {
    const tbody = document.getElementById('adminTransactionsTableBody');
    if (transactions.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="no-data">No transactions found</td></tr>';
        return;
    }
    
    const accounts = getData('bankAccounts');
    const users = getData('bankUsers');
    
    transactions.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    tbody.innerHTML = transactions.map(t => {
        const account = accounts.find(a => a.id === t.accountId);
        const user = account ? users.find(u => u.id === account.userId) : null;
        const date = new Date(t.timestamp);
        const dateStr = date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const amountClass = t.amount > 0 ? 'positive' : 'negative';
        const amountSign = t.amount > 0 ? '+' : '';
        const status = t.status || 'completed';
        
        return `
            <tr>
                <td>${dateStr}</td>
                <td>${user ? user.fullName : 'Unknown'}</td>
                <td>${t.type.charAt(0).toUpperCase() + t.type.slice(1)}</td>
                <td>${t.description}</td>
                <td class="transaction-amount ${amountClass}">${amountSign}₹${Math.abs(t.amount).toFixed(2)}</td>
                <td><span class="transaction-status ${status}">${status}</span></td>
            </tr>
        `;
    }).join('');
}

function loadCustomerFilter() {
    const accounts = getData('bankAccounts');
    const users = getData('bankUsers');
    const select = document.getElementById('adminTransactionCustomerFilter');
    
    select.innerHTML = '<option value="all">All Customers</option>' +
        accounts.map(account => {
            const user = users.find(u => u.id === account.userId);
            return `<option value="${account.id}">${user ? user.fullName : 'Unknown'}</option>`;
        }).join('');
}

function filterAdminTransactions() {
    const type = document.getElementById('adminTransactionTypeFilter').value;
    const customerId = document.getElementById('adminTransactionCustomerFilter').value;
    const fromDate = document.getElementById('adminTransactionDateFrom').value;
    const toDate = document.getElementById('adminTransactionDateTo').value;
    
    let transactions = getData('bankTransactions');
    
    if (type !== 'all') {
        transactions = transactions.filter(t => t.type === type);
    }
    
    if (customerId !== 'all') {
        const accounts = getData('bankAccounts');
        const account = accounts.find(a => a.id === customerId);
        if (account) {
            transactions = transactions.filter(t => t.accountId === account.id);
        }
    }
    
    if (fromDate) {
        transactions = transactions.filter(t => new Date(t.timestamp) >= new Date(fromDate));
    }
    
    if (toDate) {
        transactions = transactions.filter(t => new Date(t.timestamp) <= new Date(toDate + 'T23:59:59'));
    }
    
    displayAllTransactions(transactions);
}

function loadAllLoanApplications() {
    const loans = getData('bankLoans');
    const users = getData('bankUsers');
    
    const container = document.getElementById('adminLoanApplications');
    if (loans.length === 0) {
        container.innerHTML = '<p class="no-data">No loan applications</p>';
        return;
    }
    
    container.innerHTML = loans.map(loan => {
        const user = users.find(u => u.id === loan.userId);
        const appliedDate = new Date(loan.appliedDate).toLocaleDateString();
        const statusClass = loan.status;
        
        return `
            <div class="loan-item">
                <h4>${loan.loanType.charAt(0).toUpperCase() + loan.loanType.slice(1)} Loan - ${user ? user.fullName : 'Unknown'}</h4>
                <p><strong>Amount:</strong> ₹${loan.amount.toFixed(2)}</p>
                <p><strong>Tenure:</strong> ${loan.tenure} months</p>
                <p><strong>Purpose:</strong> ${loan.purpose}</p>
                <p><strong>Applied Date:</strong> ${appliedDate}</p>
                <p><strong>Status:</strong> <span class="loan-status ${statusClass}">${loan.status}</span></p>
                ${loan.status === 'pending' ? `
                    <div style="margin-top: 12px;">
                        <button class="btn btn-success btn-sm" onclick="approveLoan('${loan.id}')">Approve</button>
                        <button class="btn btn-danger btn-sm" onclick="rejectLoan('${loan.id}')">Reject</button>
                    </div>
                ` : ''}
                ${loan.status === 'approved' ? `
                    <p><strong>Interest Rate:</strong> ${loan.interestRate}%</p>
                    <p><strong>Monthly EMI:</strong> ₹${loan.monthlyEMI?.toFixed(2) || 'N/A'}</p>
                ` : ''}
            </div>
        `;
    }).join('');
}

function approveLoan(loanId) {
    const loans = getData('bankLoans');
    const loanIndex = loans.findIndex(l => l.id === loanId);
    
    if (loanIndex !== -1) {
        const loan = loans[loanIndex];
        const monthlyRate = loan.interestRate / 100 / 12;
        const monthlyEMI = loan.amount * (monthlyRate * Math.pow(1 + monthlyRate, loan.tenure)) / (Math.pow(1 + monthlyRate, loan.tenure) - 1);
        
        loans[loanIndex] = {
            ...loan,
            status: 'approved',
            approvedDate: new Date().toISOString(),
            interestRate: loan.interestRate || 12.5,
            monthlyEMI: monthlyEMI,
            remainingAmount: loan.amount
        };
        
        saveData('bankLoans', loans);
        showToast('Loan approved successfully!', 'success');
        loadAdminPendingLoans();
        loadAllLoanApplications();
        loadAdminDashboard();
    }
}

function rejectLoan(loanId) {
    if (!confirm('Are you sure you want to reject this loan application?')) {
        return;
    }
    
    const loans = getData('bankLoans');
    const loanIndex = loans.findIndex(l => l.id === loanId);
    
    if (loanIndex !== -1) {
        loans[loanIndex].status = 'rejected';
        loans[loanIndex].rejectedDate = new Date().toISOString();
        saveData('bankLoans', loans);
        showToast('Loan rejected', 'success');
        loadAdminPendingLoans();
        loadAllLoanApplications();
        loadAdminDashboard();
    }
}

// Admin Fund Deposit Functions
function loadDepositAccounts() {
    const accounts = getData('bankAccounts');
    const users = getData('bankUsers');
    const select = document.getElementById('adminDepositAccount');
    
    if (!select) return;
    
    select.innerHTML = '<option value="">Select Customer Account</option>' +
        accounts.map(account => {
            const user = users.find(u => u.id === account.userId);
            if (!user) return '';
            return `<option value="${account.id}">${account.accountNumber} - ${user.fullName} (Balance: ₹${account.balance.toFixed(2)})</option>`;
        }).join('');
}

function processAdminDeposit(formData) {
    const accountId = formData.accountId;
    const amount = parseFloat(formData.amount);
    
    if (amount <= 0) {
        showToast('Invalid amount', 'error');
        return false;
    }
    
    const accounts = getData('bankAccounts');
    const accountIndex = accounts.findIndex(a => a.id === accountId);
    
    if (accountIndex === -1) {
        showToast('Account not found', 'error');
        return false;
    }
    
    const account = accounts[accountIndex];
    account.balance += amount;
    
    // Create deposit transaction
    const transaction = {
        id: generateId(),
        accountId: account.id,
        type: 'deposit',
        description: `${formData.depositType} - ${formData.description}`,
        amount: amount,
        balance: account.balance,
        timestamp: new Date().toISOString(),
        status: 'completed',
        depositType: formData.depositType,
        remarks: formData.remarks || '',
        processedBy: currentUser.id
    };
    
    const transactions = getData('bankTransactions');
    transactions.unshift(transaction); // Add to beginning
    
    accounts[accountIndex] = account;
    
    saveData('bankAccounts', accounts);
    saveData('bankTransactions', transactions);
    
    showToast(`Successfully deposited ₹${amount.toFixed(2)} to account ${account.accountNumber}`, 'success');
    document.getElementById('adminFundDepositForm').reset();
    loadDepositAccounts();
    loadAdminRecentDeposits();
    loadAdminDashboard();
    return true;
}

function loadAdminRecentDeposits() {
    const container = document.getElementById('adminRecentDeposits');
    if (!container) return;
    
    const transactions = getData('bankTransactions');
    const deposits = transactions
        .filter(t => t.type === 'deposit' && t.processedBy)
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
        .slice(0, 10);
    
    if (deposits.length === 0) {
        container.innerHTML = '<p class="no-data">No recent deposits</p>';
    } else {
        const accounts = getData('bankAccounts');
        const users = getData('bankUsers');
        
        container.innerHTML = deposits.map(t => {
            const account = accounts.find(a => a.id === t.accountId);
            const user = account ? users.find(u => u.id === account.userId) : null;
            const date = new Date(t.timestamp);
            const dateStr = date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            
            return `
                <div class="transaction-item">
                    <div class="transaction-icon" style="background: var(--accent-green);">+</div>
                    <div class="transaction-info" style="flex: 1;">
                        <div class="transaction-type">${user ? user.fullName : 'Unknown'} - ${account ? account.accountNumber : 'N/A'}</div>
                        <div class="transaction-desc">${t.description} - ${dateStr}</div>
                        ${t.remarks ? `<div style="color: var(--text-secondary); font-size: 0.8rem; margin-top: 4px;">${t.remarks}</div>` : ''}
                    </div>
                    <div style="text-align: right;">
                        <div class="transaction-amount positive">+₹${Math.abs(t.amount).toFixed(2)}</div>
                        <div style="color: var(--text-secondary); font-size: 0.8rem; margin-top: 4px;">${t.depositType || 'Deposit'}</div>
                    </div>
                </div>
            `;
        }).join('');
    }
}

// Admin Fund Withdrawal Functions
function loadWithdrawalAccounts() {
    const accounts = getData('bankAccounts');
    const users = getData('bankUsers');
    const select = document.getElementById('adminWithdrawalAccount');
    
    if (!select) return;
    
    select.innerHTML = '<option value="">Select Customer Account</option>' +
        accounts.map(account => {
            const user = users.find(u => u.id === account.userId);
            if (!user) return '';
            return `<option value="${account.id}">${account.accountNumber} - ${user.fullName} (Balance: ₹${account.balance.toFixed(2)})</option>`;
        }).join('');
    
    // Show balance when account is selected
    select.addEventListener('change', function() {
        const accountId = this.value;
        const account = accounts.find(a => a.id === accountId);
        const info = document.getElementById('withdrawalBalanceInfo');
        if (account && info) {
            info.textContent = `Current Balance: ₹${account.balance.toFixed(2)}`;
        } else if (info) {
            info.textContent = '';
        }
    });
}

function processAdminWithdrawal(formData) {
    const accountId = formData.accountId;
    const amount = parseFloat(formData.amount);
    
    if (amount <= 0) {
        showToast('Invalid amount', 'error');
        return false;
    }
    
    const accounts = getData('bankAccounts');
    const accountIndex = accounts.findIndex(a => a.id === accountId);
    
    if (accountIndex === -1) {
        showToast('Account not found', 'error');
        return false;
    }
    
    const account = accounts[accountIndex];
    
    if (account.balance < amount) {
        showToast('Insufficient balance in customer account', 'error');
        return false;
    }
    
    account.balance -= amount;
    
    // Create withdrawal transaction
    const transaction = {
        id: generateId(),
        accountId: account.id,
        type: 'withdrawal',
        description: `${formData.withdrawalType} - ${formData.description}`,
        amount: -amount,
        balance: account.balance,
        timestamp: new Date().toISOString(),
        status: 'completed',
        withdrawalType: formData.withdrawalType,
        remarks: formData.remarks || '',
        processedBy: currentUser.id
    };
    
    const transactions = getData('bankTransactions');
    transactions.unshift(transaction);
    
    accounts[accountIndex] = account;
    
    saveData('bankAccounts', accounts);
    saveData('bankTransactions', transactions);
    
    showToast(`Successfully withdrawn ₹${amount.toFixed(2)} from account ${account.accountNumber}`, 'success');
    document.getElementById('adminFundWithdrawalForm').reset();
    document.getElementById('withdrawalBalanceInfo').textContent = '';
    loadWithdrawalAccounts();
    loadAdminRecentWithdrawals();
    loadAdminDashboard();
    return true;
}

function loadAdminRecentWithdrawals() {
    const container = document.getElementById('adminRecentWithdrawals');
    if (!container) return;
    
    const transactions = getData('bankTransactions');
    const withdrawals = transactions
        .filter(t => t.type === 'withdrawal' && t.processedBy)
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
        .slice(0, 10);
    
    if (withdrawals.length === 0) {
        container.innerHTML = '<p class="no-data">No recent withdrawals</p>';
    } else {
        const accounts = getData('bankAccounts');
        const users = getData('bankUsers');
        
        container.innerHTML = withdrawals.map(t => {
            const account = accounts.find(a => a.id === t.accountId);
            const user = account ? users.find(u => u.id === account.userId) : null;
            const date = new Date(t.timestamp);
            const dateStr = date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            
            return `
                <div class="transaction-item">
                    <div class="transaction-icon" style="background: var(--accent-pink);">-</div>
                    <div class="transaction-info" style="flex: 1;">
                        <div class="transaction-type">${user ? user.fullName : 'Unknown'} - ${account ? account.accountNumber : 'N/A'}</div>
                        <div class="transaction-desc">${t.description} - ${dateStr}</div>
                        ${t.remarks ? `<div style="color: var(--text-secondary); font-size: 0.8rem; margin-top: 4px;">${t.remarks}</div>` : ''}
                    </div>
                    <div style="text-align: right;">
                        <div class="transaction-amount negative">-₹${Math.abs(t.amount).toFixed(2)}</div>
                        <div style="color: var(--text-secondary); font-size: 0.8rem; margin-top: 4px;">${t.withdrawalType || 'Withdrawal'}</div>
                    </div>
                </div>
            `;
        }).join('');
    }
}

// Loan Repayment Functions
function loadLoanRepaymentOptions() {
    const loans = getData('bankLoans');
    const select = document.getElementById('repaymentLoanId');
    
    if (!select) return;
    
    const activeLoans = loans.filter(l => l.status === 'approved' && l.remainingAmount > 0);
    
    select.innerHTML = '<option value="">Select Active Loan</option>' +
        activeLoans.map(loan => {
            const users = getData('bankUsers');
            const user = users.find(u => u.id === loan.userId);
            return `<option value="${loan.id}">${loan.loanType.charAt(0).toUpperCase() + loan.loanType.slice(1)} Loan - ${user ? user.fullName : 'Unknown'} (Remaining: ₹${loan.remainingAmount?.toFixed(2) || loan.amount.toFixed(2)})</option>`;
        }).join('');
}

function processLoanRepayment(formData) {
    const loanId = formData.loanId;
    const amount = parseFloat(formData.amount);
    const paymentType = formData.paymentType;
    
    const loans = getData('bankLoans');
    const loanIndex = loans.findIndex(l => l.id === loanId);
    
    if (loanIndex === -1) {
        showToast('Loan not found', 'error');
        return false;
    }
    
    const loan = loans[loanIndex];
    const accounts = getData('bankAccounts');
    const account = accounts.find(a => a.id === loan.accountId);
    
    if (!account) {
        showToast('Account not found', 'error');
        return false;
    }
    
    if (account.balance < amount) {
        showToast('Customer has insufficient balance for this payment', 'error');
        return false;
    }
    
    // Deduct from account
    account.balance -= amount;
    
    // Update loan
    if (paymentType === 'full') {
        loan.remainingAmount = 0;
        loan.status = 'closed';
    } else {
        loan.remainingAmount = Math.max(0, (loan.remainingAmount || loan.amount) - amount);
    }
    
    // Create transaction
    const transaction = {
        id: generateId(),
        accountId: account.id,
        type: 'loan',
        description: `Loan Repayment - ${loan.loanType} - ${formData.description}`,
        amount: -amount,
        balance: account.balance,
        timestamp: new Date().toISOString(),
        status: 'completed',
        loanId: loan.id,
        paymentType: paymentType
    };
    
    const transactions = getData('bankTransactions');
    transactions.unshift(transaction);
    
    const accountIndex = accounts.findIndex(a => a.id === account.id);
    accounts[accountIndex] = account;
    loans[loanIndex] = loan;
    
    saveData('bankAccounts', accounts);
    saveData('bankLoans', loans);
    saveData('bankTransactions', transactions);
    
    showToast(`Loan repayment of ₹${amount.toFixed(2)} processed successfully`, 'success');
    document.getElementById('adminLoanRepaymentForm').reset();
    loadLoanRepaymentOptions();
    loadAllLoanApplications();
    loadLoanStatistics();
    loadAdminDashboard();
    return true;
}

function loadLoanStatistics() {
    const loans = getData('bankLoans');
    const total = loans.length;
    const active = loans.filter(l => l.status === 'approved' && (l.remainingAmount || l.amount) > 0).length;
    const pending = loans.filter(l => l.status === 'pending').length;
    const totalDisbursed = loans
        .filter(l => l.status === 'approved')
        .reduce((sum, l) => sum + l.amount, 0);
    
    document.getElementById('totalLoansStat').textContent = total;
    document.getElementById('activeLoansStat').textContent = active;
    document.getElementById('totalDisbursedStat').textContent = `₹${totalDisbursed.toFixed(2)}`;
    document.getElementById('pendingLoansStat').textContent = pending;
}

// Statement Generation Functions
function loadStatementAccounts() {
    const accounts = getData('bankAccounts');
    const users = getData('bankUsers');
    const select = document.getElementById('statementAccount');
    
    if (!select) return;
    
    select.innerHTML = '<option value="">Select Customer Account</option>' +
        accounts.map(account => {
            const user = users.find(u => u.id === account.userId);
            if (!user) return '';
            return `<option value="${account.id}">${account.accountNumber} - ${user.fullName}</option>`;
        }).join('');
}

function generateStatement(formData) {
    const accountId = formData.accountId;
    const fromDate = new Date(formData.fromDate);
    const toDate = new Date(formData.toDate);
    const format = formData.format;
    
    const accounts = getData('bankAccounts');
    const account = accounts.find(a => a.id === accountId);
    const users = getData('bankUsers');
    const user = account ? users.find(u => u.id === account.userId) : null;
    
    if (!account) {
        showToast('Account not found', 'error');
        return false;
    }
    
    const transactions = getData('bankTransactions');
    const accountTransactions = transactions
        .filter(t => {
            const tDate = new Date(t.timestamp);
            return t.accountId === account.id && tDate >= fromDate && tDate <= toDate;
        })
        .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    
    // Calculate opening balance (balance before first transaction in period)
    let openingBalance = account.balance;
    if (accountTransactions.length > 0) {
        // Opening balance = first transaction balance - first transaction amount
        openingBalance = accountTransactions[0].balance - accountTransactions[0].amount;
    } else {
        // If no transactions in period, opening balance equals current balance
        openingBalance = account.balance;
    }
    const closingBalance = account.balance;
    const totalCredits = accountTransactions.filter(t => t.amount > 0).reduce((sum, t) => sum + t.amount, 0);
    const totalDebits = Math.abs(accountTransactions.filter(t => t.amount < 0).reduce((sum, t) => sum + t.amount, 0));
    
    const container = document.getElementById('statementContent');
    const preview = document.getElementById('statementPreview');
    
    let statementHTML = `
        <div style="background: white; padding: 30px; border-radius: 12px;">
            <div style="text-align: center; margin-bottom: 30px; border-bottom: 2px solid var(--border-light); padding-bottom: 20px;">
                <h2 style="color: var(--accent-purple); margin-bottom: 10px;">🏦 Bank Statement</h2>
                <p style="color: var(--text-secondary);">${format.charAt(0).toUpperCase() + format.slice(1)} Statement</p>
            </div>
            
            <div style="margin-bottom: 30px;">
                <div class="form-row">
                    <div style="flex: 1;">
                        <p><strong>Account Holder:</strong> ${user ? user.fullName : 'N/A'}</p>
                        <p><strong>Account Number:</strong> ${account.accountNumber}</p>
                        <p><strong>Account Type:</strong> ${account.accountType}</p>
                        <p><strong>IFSC Code:</strong> ${account.ifsc}</p>
                    </div>
                    <div style="flex: 1;">
                        <p><strong>Statement Period:</strong> ${fromDate.toLocaleDateString()} to ${toDate.toLocaleDateString()}</p>
                        <p><strong>Branch:</strong> ${account.branch}</p>
                        <p><strong>Generated On:</strong> ${new Date().toLocaleDateString()}</p>
                        <p><strong>Generated By:</strong> ${currentUser.fullName}</p>
                    </div>
                </div>
            </div>
            
            <div style="background: var(--bg-primary); padding: 20px; border-radius: 8px; margin-bottom: 20px;">
                <div class="form-row">
                    <div style="flex: 1;">
                        <p><strong>Opening Balance:</strong> <span style="color: var(--text-primary); font-weight: 600;">₹${openingBalance.toFixed(2)}</span></p>
                        <p><strong>Total Credits:</strong> <span style="color: var(--accent-green); font-weight: 600;">₹${totalCredits.toFixed(2)}</span></p>
                    </div>
                    <div style="flex: 1;">
                        <p><strong>Total Debits:</strong> <span style="color: var(--accent-pink); font-weight: 600;">₹${totalDebits.toFixed(2)}</span></p>
                        <p><strong>Closing Balance:</strong> <span style="color: var(--accent-purple); font-weight: 600; font-size: 1.2rem;">₹${closingBalance.toFixed(2)}</span></p>
                    </div>
                </div>
            </div>
            
            <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
                <thead>
                    <tr style="background: var(--bg-primary);">
                        <th style="padding: 12px; text-align: left; border-bottom: 2px solid var(--border-light);">Date</th>
                        <th style="padding: 12px; text-align: left; border-bottom: 2px solid var(--border-light);">Description</th>
                        <th style="padding: 12px; text-align: right; border-bottom: 2px solid var(--border-light);">Debit</th>
                        <th style="padding: 12px; text-align: right; border-bottom: 2px solid var(--border-light);">Credit</th>
                        <th style="padding: 12px; text-align: right; border-bottom: 2px solid var(--border-light);">Balance</th>
                    </tr>
                </thead>
                <tbody>
                    ${accountTransactions.map(t => {
                        const date = new Date(t.timestamp);
                        const debit = t.amount < 0 ? `₹${Math.abs(t.amount).toFixed(2)}` : '-';
                        const credit = t.amount > 0 ? `₹${t.amount.toFixed(2)}` : '-';
                        return `
                            <tr style="border-bottom: 1px solid var(--border-light);">
                                <td style="padding: 12px;">${date.toLocaleDateString()}</td>
                                <td style="padding: 12px;">${t.description}</td>
                                <td style="padding: 12px; text-align: right; color: ${t.amount < 0 ? 'var(--accent-pink)' : 'var(--text-secondary)'};">${debit}</td>
                                <td style="padding: 12px; text-align: right; color: ${t.amount > 0 ? 'var(--accent-green)' : 'var(--text-secondary)'};">${credit}</td>
                                <td style="padding: 12px; text-align: right; font-weight: 600;">₹${t.balance.toFixed(2)}</td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        </div>
    `;
    
    container.innerHTML = statementHTML;
    preview.style.display = 'block';
    showToast('Statement generated successfully', 'success');
    return true;
}

// ==================== Utility Functions ====================

function showToast(message, type = 'success') {
    const toast = document.getElementById('notificationToast');
    toast.textContent = message;
    toast.className = `toast ${type} show`;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Make functions globally accessible
window.navigateTo = navigateTo;
window.approveLoan = approveLoan;
window.rejectLoan = rejectLoan;
window.viewCustomerDetails = viewCustomerDetails;
window.closeEditCustomerSection = closeEditCustomerSection;
window.deactivateAccount = deactivateAccount;
window.logout = logout; // Make logout globally accessible

// ==================== Event Listeners ====================

document.addEventListener('DOMContentLoaded', () => {
    initializeSampleData();
    
    // Check session
    if (!checkSession()) {
        showLogin();
    }
    
    // Login form
    document.getElementById('loginForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('loginUsername').value;
        const password = document.getElementById('loginPassword').value;
        
        if (login(username, password)) {
            // Success handled in login function
        } else {
            document.getElementById('loginError').textContent = 'Invalid username or password';
            showToast('Login failed. Please check your credentials.', 'error');
        }
    });
    
    // Register form
    document.getElementById('registerForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const password = document.getElementById('regPassword').value;
        const confirmPassword = document.getElementById('regConfirmPassword').value;
        
        if (password !== confirmPassword) {
            document.getElementById('registerError').textContent = 'Passwords do not match';
            return;
        }
        
        const userData = {
            fullName: document.getElementById('regFullName').value,
            email: document.getElementById('regEmail').value,
            username: document.getElementById('regUsername').value,
            password: password,
            phone: document.getElementById('regPhone').value
        };
        
        const result = register(userData);
        if (result.success) {
            showToast(result.message, 'success');
            setTimeout(() => {
                showLogin();
                document.getElementById('loginUsername').value = userData.username;
            }, 1000);
        } else {
            document.getElementById('registerError').textContent = result.message;
        }
    });
    
    // Forgot password form
    document.getElementById('forgotPasswordForm').addEventListener('submit', (e) => {
        e.preventDefault();
        showToast('Password reset link sent to your email (Demo)', 'success');
        setTimeout(() => showLogin(), 2000);
    });
    
    // Navigation links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = link.getAttribute('data-page');
            navigateTo(page);
        });
    });
    
    // Enhanced logout button handling
    function setupLogoutButtons() {
        const customerLogoutBtn = document.getElementById('customerLogout');
        const adminLogoutBtn = document.getElementById('adminLogout');
        
        if (customerLogoutBtn) {
            customerLogoutBtn.onclick = (e) => {
                e.preventDefault();
                logout();
            };
        }
        
        if (adminLogoutBtn) {
            adminLogoutBtn.onclick = (e) => {
                e.preventDefault();
                logout();
            };
        }
    }
    
    // Setup logout buttons when DOM is loaded and after any dynamic content
    setupLogoutButtons();
    
    // Auth navigation
    document.getElementById('showRegister')?.addEventListener('click', (e) => {
        e.preventDefault();
        showRegister();
    });
    
    document.getElementById('backToLogin')?.addEventListener('click', (e) => {
        e.preventDefault();
        showLogin();
    });
    
    document.getElementById('showForgotPassword')?.addEventListener('click', (e) => {
        e.preventDefault();
        showForgotPassword();
    });
    
    document.getElementById('backToLoginFromForgot')?.addEventListener('click', (e) => {
        e.preventDefault();
        showLogin();
    });
    
    // Customer forms
    document.getElementById('transferForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = {
            toAccount: document.getElementById('transferToAccount').value,
            ifsc: document.getElementById('transferIFSC').value,
            recipientName: document.getElementById('transferRecipientName').value,
            amount: document.getElementById('transferAmount').value,
            remarks: document.getElementById('transferRemarks').value,
            otp: document.getElementById('transferOTP').value
        };
        
        if (sessionStorage.getItem('transferOTP')) {
            if (confirmTransfer(formData)) {
                e.target.reset();
            }
        } else {
            initiateTransfer(formData);
        }
    });
    
    document.getElementById('billPaymentForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = {
            category: document.getElementById('billCategory').value,
            provider: document.getElementById('billProvider').value,
            accountNumber: document.getElementById('billAccountNumber').value,
            amount: document.getElementById('billAmount').value
        };
        processBillPayment(formData);
    });
    
    document.getElementById('loanApplicationForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = {
            loanType: document.getElementById('loanType').value,
            amount: document.getElementById('loanAmount').value,
            tenure: document.getElementById('loanTenure').value,
            purpose: document.getElementById('loanPurpose').value
        };
        applyForLoan(formData);
    });
    
    document.getElementById('filterTransactions')?.addEventListener('click', filterTransactions);
    
    document.getElementById('downloadStatement')?.addEventListener('click', () => {
        showToast('Statement download feature - would generate PDF in production', 'warning');
    });
    
    // Location search
    document.getElementById('searchLocation')?.addEventListener('click', (e) => {
        e.preventDefault();
        searchLocation();
    });
    
    document.getElementById('locatorSearch')?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            searchLocation();
        }
    });
    
    // Admin forms
    document.getElementById('adminCreateCustomerForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = {
            fullName: document.getElementById('adminCustomerName').value,
            email: document.getElementById('adminCustomerEmail').value,
            phone: document.getElementById('adminCustomerPhone').value,
            address: document.getElementById('adminCustomerAddress').value,
            username: document.getElementById('adminCustomerUsername').value,
            password: document.getElementById('adminCustomerPassword').value
        };
        createCustomerAccount(formData);
    });
    
    // Admin edit customer form
    document.getElementById('adminEditCustomerForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = {
            accountId: document.getElementById('editCustomerId').value,
            fullName: document.getElementById('editCustomerName').value,
            email: document.getElementById('editCustomerEmail').value,
            phone: document.getElementById('editCustomerPhone').value,
            address: document.getElementById('editCustomerAddress').value,
            username: document.getElementById('editCustomerUsername').value,
            status: document.getElementById('editAccountStatus').value
        };
        updateCustomerDetails(formData);
    });
    
    document.getElementById('adminFilterTransactions')?.addEventListener('click', filterAdminTransactions);
    
    // Admin fund deposit form
    document.getElementById('adminFundDepositForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = {
            accountId: document.getElementById('adminDepositAccount').value,
            amount: document.getElementById('adminDepositAmount').value,
            depositType: document.getElementById('adminDepositType').value,
            description: document.getElementById('adminDepositDescription').value,
            remarks: document.getElementById('adminDepositRemarks').value
        };
        processAdminDeposit(formData);
    });
    
    // Admin fund withdrawal form
    document.getElementById('adminFundWithdrawalForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = {
            accountId: document.getElementById('adminWithdrawalAccount').value,
            amount: document.getElementById('adminWithdrawalAmount').value,
            withdrawalType: document.getElementById('adminWithdrawalType').value,
            description: document.getElementById('adminWithdrawalDescription').value,
            remarks: document.getElementById('adminWithdrawalRemarks').value
        };
        if (confirm(`Are you sure you want to withdraw ₹${formData.amount} from this account?`)) {
            processAdminWithdrawal(formData);
        }
    });
    
    // Admin loan repayment form
    document.getElementById('adminLoanRepaymentForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = {
            loanId: document.getElementById('repaymentLoanId').value,
            amount: document.getElementById('repaymentAmount').value,
            paymentType: document.getElementById('repaymentType').value,
            description: document.getElementById('repaymentDescription').value
        };
        processLoanRepayment(formData);
    });
    
    // Statement generation form
    document.getElementById('adminStatementForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = {
            accountId: document.getElementById('statementAccount').value,
            fromDate: document.getElementById('statementDateFrom').value,
            toDate: document.getElementById('statementDateTo').value,
            format: document.getElementById('statementFormat').value
        };
        generateStatement(formData);
    });
    
    // Statement download and print
    document.getElementById('downloadStatementBtn')?.addEventListener('click', () => {
        const content = document.getElementById('statementContent').innerHTML;
        const printWindow = window.open('', '', 'height=600,width=800');
        printWindow.document.write('<html><head><title>Bank Statement</title>');
        printWindow.document.write('<style>body{font-family:Arial,sans-serif;padding:20px;}table{width:100%;border-collapse:collapse;}th,td{padding:8px;text-align:left;border-bottom:1px solid #ddd;}</style>');
        printWindow.document.write('</head><body>');
        printWindow.document.write(content);
        printWindow.document.write('</body></html>');
        printWindow.document.close();
        printWindow.print();
        showToast('Statement ready for download/print', 'success');
    });
    
    document.getElementById('printStatementBtn')?.addEventListener('click', () => {
        const content = document.getElementById('statementContent');
        const printWindow = window.open('', '', 'height=600,width=800');
        printWindow.document.write('<html><head><title>Bank Statement</title>');
        printWindow.document.write('<style>body{font-family:Arial,sans-serif;padding:20px;}table{width:100%;border-collapse:collapse;}th,td{padding:8px;text-align:left;border-bottom:1px solid #ddd;}</style>');
        printWindow.document.write('</head><body>');
        printWindow.document.write(content.innerHTML);
        printWindow.document.write('</body></html>');
        printWindow.document.close();
        printWindow.print();
    });
    
    // Enhanced report generation
    document.getElementById('generateFinancialReport')?.addEventListener('click', () => {
        const accounts = getData('bankAccounts');
        const transactions = getData('bankTransactions');
        const loans = getData('bankLoans');
        
        const totalBalance = accounts.reduce((sum, a) => sum + a.balance, 0);
        const todayTransactions = transactions.filter(t => {
            const today = new Date().toDateString();
            return new Date(t.timestamp).toDateString() === today;
        });
        const activeLoans = loans.filter(l => l.status === 'approved' && (l.remainingAmount || l.amount) > 0);
        
        const reportHTML = `
            <div class="dashboard-card">
                <h3>Financial Summary Report</h3>
                <div class="stats-grid" style="margin-top: 20px;">
                    <div class="stat-card">
                        <div class="stat-label">Total Bank Balance</div>
                        <div class="stat-value" style="font-size: 1.8rem;">₹${totalBalance.toFixed(2)}</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-label">Total Accounts</div>
                        <div class="stat-value">${accounts.length}</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-label">Today's Transactions</div>
                        <div class="stat-value">${todayTransactions.length}</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-label">Active Loans</div>
                        <div class="stat-value">${activeLoans.length}</div>
                    </div>
                </div>
            </div>
        `;
        
        document.getElementById('reportOutput').innerHTML = reportHTML;
        showToast('Financial report generated', 'success');
    });
    
    // Report generation
    document.getElementById('generateDailyReport')?.addEventListener('click', () => {
        const transactions = getData('bankTransactions');
        const today = new Date().toDateString();
        const todayTransactions = transactions.filter(t => new Date(t.timestamp).toDateString() === today);
        showToast(`Daily Report: ${todayTransactions.length} transactions today`, 'success');
    });
    
    document.getElementById('generateLoanReport')?.addEventListener('click', () => {
        const loans = getData('bankLoans');
        const approved = loans.filter(l => l.status === 'approved').length;
        showToast(`Loan Portfolio: ${approved} approved loans`, 'success');
    });
    
    document.getElementById('generateActivityReport')?.addEventListener('click', () => {
        const accounts = getData('bankAccounts');
        showToast(`Customer Activity: ${accounts.length} active accounts`, 'success');
    });
    
    // Re-setup logout buttons after any dynamic content changes
    const observer = new MutationObserver(() => {
        setupLogoutButtons();
    });
    
    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
});