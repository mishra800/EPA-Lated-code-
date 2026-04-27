// Admin Portal Script - Pure localStorage Version (No Firebase)

// Enhanced safe storage access functions with fallback
let storageAvailable = true;
let memoryStorage = {}; // Fallback in-memory storage

function checkStorageAvailability() {
    try {
        const test = '__storage_test__';
        localStorage.setItem(test, test);
        localStorage.removeItem(test);
        return true;
    } catch (error) {
        console.warn('Storage not available, using memory fallback:', error);
        return false;
    }
}

function safeGetItem(key, storage = 'localStorage') {
    try {
        if (!storageAvailable) {
            return memoryStorage[`${storage}_${key}`] || null;
        }
        const storageObj = storage === 'localStorage' ? localStorage : sessionStorage;
        return storageObj.getItem(key);
    } catch (error) {
        console.warn(`Storage access blocked for ${storage}, using memory fallback:`, error);
        return memoryStorage[`${storage}_${key}`] || null;
    }
}

function safeSetItem(key, value, storage = 'localStorage') {
    try {
        if (!storageAvailable) {
            memoryStorage[`${storage}_${key}`] = value;
            return true;
        }
        const storageObj = storage === 'localStorage' ? localStorage : sessionStorage;
        storageObj.setItem(key, value);
        return true;
    } catch (error) {
        console.warn(`Storage access blocked for ${storage}, using memory fallback:`, error);
        memoryStorage[`${storage}_${key}`] = value;
        return true;
    }
}

function safeRemoveItem(key, storage = 'localStorage') {
    try {
        if (!storageAvailable) {
            delete memoryStorage[`${storage}_${key}`];
            return true;
        }
        const storageObj = storage === 'localStorage' ? localStorage : sessionStorage;
        storageObj.removeItem(key);
        return true;
    } catch (error) {
        console.warn(`Storage access blocked for ${storage}, using memory fallback:`, error);
        delete memoryStorage[`${storage}_${key}`];
        return true;
    }
}

class RealTimeAdminPortal {
    constructor() {
        this.clientData = [];
        // Check storage availability on initialization
        storageAvailable = checkStorageAvailability();
        if (!storageAvailable) {
            console.warn('Browser storage not available. Using memory storage. Data will not persist between sessions.');
            this.showNotification('Storage not available - using temporary memory storage', 'warning');
        }
        this.init();
    }

    async init() {
        await this.loadClientData();
        this.setupEventListeners();
        this.setupSearchFilters();
        this.startRealTimeUpdates();
        this.updateTimeZones();
        this.startTimeUpdates();
    }

    // Load client data from NAS or localStorage
    async loadClientData() {
        try {
            console.log('Loading client data...');
            
            // Try NAS first
            try {
                const response = await fetch('http://localhost:10000/api/storage/clients');
                if (response.ok) {
                    const result = await response.json();
                    if (result.success && Array.isArray(result.data) && result.data.length > 0) {
                        console.log('✅ Loaded data from NAS:', result.data.length, 'clients');
                        this.clientData = result.data;
                        this.saveClientData(false); // Cache to local, false = don't sync back
                        this.renderClientTable();
                        this.updateResultsInfo();
                        return; // Successfully loaded from NAS
                    }
                }
            } catch (netError) {
                console.warn('Could not connect to NAS server, falling back to local storage');
            }

            // Fallback to local
            this.loadFromLocalStorage();
            this.renderClientTable();
            this.updateResultsInfo();
        } catch (error) {
            console.error('Error loading client data:', error);
            this.clientData = [];
            this.renderClientTable();
            this.showNotification('Error loading client data', 'error');
        }
    }

    // Load from localStorage
    loadFromLocalStorage() {
        try {
            const stored = safeGetItem('epaClients');
            this.clientData = [];
            
            if (stored) {
                try {
                    this.clientData = JSON.parse(stored);
                    console.log('Loaded client data from localStorage:', this.clientData.length, 'clients');
                } catch (error) {
                    console.warn('Error parsing EPA clients from localStorage:', error);
                    this.clientData = [];
                }
            }
            
            // If no epaClients data, try to load from registeredUsers for backward compatibility
            if (this.clientData.length === 0) {
                const registeredUsersStr = safeGetItem('registeredUsers');
                
                if (registeredUsersStr) {
                    let registeredUsers = [];
                    try {
                        registeredUsers = JSON.parse(registeredUsersStr);
                        console.log('Converting registered users to EPA clients format');
                        
                        // Convert registeredUsers to epaClients format
                        this.clientData = registeredUsers.map((user, index) => ({
                            clientId: user.clientId || `EPA${(index + 1).toString().padStart(3, '0')}`,
                            firstName: user.firstName || user.name?.split(' ')[0] || 'N/A',
                            lastName: user.lastName || user.name?.split(' ').slice(1).join(' ') || 'N/A',
                            fullName: user.firstName && user.lastName ? `${user.firstName} ${user.lastName}` : user.name || 'N/A',
                            email: user.email || 'N/A',
                            phone: user.phone || 'N/A',
                            service: user.service || 'tax-preparation',
                            password: user.password || '',
                            registrationDate: user.registrationDate || new Date().toISOString(),
                            registrationTime: user.registrationTime || new Date().toLocaleString(),
                            status: 'active',
                            adminStatus: 'Tax Schedule Pending',
                            paymentStatus: 'Pending',
                            timezone: user.timezone || 'EST',
                            documents: 'pending',
                            documentCount: 0,
                            lastActivity: user.registrationDate || new Date().toISOString(),
                            isActive: true,
                            profileComplete: false,
                            ipAddress: 'Unknown',
                            userAgent: 'Unknown',
                            registrationSource: 'Legacy Registration'
                        }));
                        
                        // Save converted data to epaClients for future use
                        safeSetItem('epaClients', JSON.stringify(this.clientData));
                    } catch (error) {
                        console.warn('Error parsing registered users:', error);
                        registeredUsers = [];
                    }
                }
            }
            
        } catch (error) {
            console.error('Error loading from localStorage:', error);
            this.clientData = [];
        }
    }

    // Setup column search filters
    setupSearchFilters() {
        // Map of filter input IDs
        const filterIds = [
            'searchClientId', 'searchFirstName', 'searchLastName', 
            'searchEmail', 'searchPhone', 'searchService', 
            'searchRegistrationDate', 'searchDocuments', 
            'searchTimezone', 'searchPayment', 'searchStatus'
        ];

        filterIds.forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                el.addEventListener('input', () => this.applyFilters());
                if (el.tagName === 'SELECT') {
                    el.addEventListener('change', () => this.applyFilters());
                }
            } else {
                // Warning only if needed
                // console.warn(`Filter element ${id} not found`);
            }
        });
    }

    // Apply all active filters
    applyFilters() {
        const filters = {
            clientId: document.getElementById('searchClientId')?.value.toLowerCase().trim() || '',
            firstName: document.getElementById('searchFirstName')?.value.toLowerCase().trim() || '',
            lastName: document.getElementById('searchLastName')?.value.toLowerCase().trim() || '',
            email: document.getElementById('searchEmail')?.value.toLowerCase().trim() || '',
            phone: document.getElementById('searchPhone')?.value.toLowerCase().trim() || '',
            service: document.getElementById('searchService')?.value.toLowerCase().trim() || '',
            registrationDate: document.getElementById('searchRegistrationDate')?.value.toLowerCase().trim() || '',
            documents: document.getElementById('searchDocuments')?.value.toLowerCase().trim() || '',
            timezone: document.getElementById('searchTimezone')?.value.toLowerCase().trim() || '',
            payment: document.getElementById('searchPayment')?.value.toLowerCase().trim() || '',
            status: document.getElementById('searchStatus')?.value || ''
        };

        const filtered = this.clientData.filter(client => {
            // Helper for partial matching
            const match = (fieldValue, filterValue) => {
                if (!filterValue) return true;
                return (fieldValue || '').toLowerCase().includes(filterValue);
            };

            if (!match(client.clientId, filters.clientId)) return false;
            if (!match(client.firstName, filters.firstName)) return false;
            if (!match(client.lastName, filters.lastName)) return false;
            if (!match(client.email, filters.email)) return false;
            if (!match(client.phone, filters.phone)) return false;
            
            // Service Name Match (using formatted name)
            const serviceName = this.formatServiceName(client.service);
            if (!match(serviceName, filters.service)) return false;

            // Date Match
            const regDate = client.registrationDate ? 
                new Date(client.registrationDate).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                }) : '';
            if (!match(regDate, filters.registrationDate)) return false;

            if (!match(client.documents, filters.documents)) return false;
            if (!match(client.timezone, filters.timezone)) return false;
            if (!match(client.paymentStatus, filters.payment)) return false;

            // Status Match (Exact or Partial) - Dropdown usually exact, but text search is partial.
            // Here status is a dropdown in the UI, so we check for strict equality if set, 
            // BUT the value in the filter object comes from 'searchStatus' which IS a dropdown.
            if (filters.status) {
                const currentStatus = client.adminStatus || client.status || 'Tax Schedule Pending';
                if (currentStatus !== filters.status) return false;
            }

            return true;
        });

        // Pass filtered data to render
        this.renderClientTable(filtered);
    }

    // Render the client table
    renderClientTable(data = null) {
        const tbody = document.getElementById('clientTableBody');
        if (!tbody) {
            console.error('Client table body not found');
            return;
        }

        // Use provided data or fallback to full list
        const clientsToRender = data || this.clientData;

        // Case 1: System has no data at all
        if (this.clientData.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="14" style="text-align: center; padding: 40px; color: #6c757d;">
                        <div style="font-size: 18px; margin-bottom: 10px;">
                            <i class="fas fa-users" style="font-size: 48px; color: #dee2e6; margin-bottom: 15px;"></i>
                        </div>
                        <h3 style="color: #495057; margin-bottom: 10px;">No Clients Registered Yet</h3>
                        <p style="margin-bottom: 15px;">Client data will appear here when users register through the website.</p>
                        <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin: 20px auto; max-width: 500px;">
                            <strong>Features:</strong><br>
                            • Automatic updates when users register<br>
                            • Live status tracking<br>
                            • No sample data - only real clients<br>
                            • Cross-tab synchronization
                        </div>
                        <button onclick="manualRefresh()" class="btn" style="background: #007bff; color: white; padding: 10px 20px; border: none; border-radius: 4px; cursor: pointer;">
                            <i class="fas fa-sync-alt"></i> Check for New Registrations
                        </button>
                    </td>
                </tr>
            `;
            return;
        }

        // Case 2: Search filters returned no results
        if (clientsToRender.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="14" style="text-align: center; padding: 40px; color: #6c757d;">
                        <i class="fas fa-search" style="font-size: 24px; color: #dee2e6; margin-bottom: 10px;"></i>
                        <p>No matching records found</p>
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = clientsToRender.map(client => {
            // Format registration date
            const regDate = client.registrationDate ? 
                new Date(client.registrationDate).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                }) : 'N/A';

            // Format service name for display
            const serviceName = this.formatServiceName(client.service);

            return `
                <tr class="client-row" data-client-id="${client.clientId}">
                    <td><input type="checkbox" class="client-checkbox" data-client-id="${client.clientId}"></td>
                    <td><span class="client-id">${client.clientId}</span></td>
                    <td>${client.firstName || 'N/A'}</td>
                    <td>${client.lastName || 'N/A'}</td>
                    <td>${client.email || 'N/A'}</td>
                    <td>${client.phone || 'N/A'}</td>
                    <td class="service-cell" title="${client.service}">${serviceName}</td>
                    <td>${regDate}</td>
                    <td>
                        <select class="status-select" data-client-id="${client.clientId}">
                            <option value="Tax Schedule Pending" ${(client.adminStatus || client.status) === 'Tax Schedule Pending' ? 'selected' : ''}>Tax Schedule Pending</option>
                            <option value="Documents Pending" ${(client.adminStatus || client.status) === 'Documents Pending' ? 'selected' : ''}>Documents Pending</option>
                            <option value="Preparation Pending" ${(client.adminStatus || client.status) === 'Preparation Pending' ? 'selected' : ''}>Preparation Pending</option>
                            <option value="Review Pending" ${(client.adminStatus || client.status) === 'Review Pending' ? 'selected' : ''}>Review Pending</option>
                            <option value="Payment Pending" ${(client.adminStatus || client.status) === 'Payment Pending' ? 'selected' : ''}>Payment Pending</option>
                            <option value="Completed" ${(client.adminStatus || client.status) === 'Completed' ? 'selected' : ''}>Completed</option>
                        </select>
                    </td>
                    <td>
                        <span class="documents-status ${client.documents === 'pending' ? 'pending' : 'uploaded'}">${client.documents || 'Pending'}</span>
                    </td>
                    <td>${client.timezone || 'EST'}</td>
                    <td>
                        <span class="payment-status ${(client.paymentStatus || 'Pending').toLowerCase()}">${client.paymentStatus || 'Pending'}</span>
                    </td>
                    <td>
                        <div class="action-buttons">
                            <button class="save-btn" onclick="saveClientChanges('${client.clientId}')" title="Save Changes">
                                <i class="fas fa-save"></i> Save
                            </button>
                            <button class="view-btn" onclick="viewClientDetails('${client.clientId}')" title="View Details">
                                <i class="fas fa-eye"></i> View
                            </button>
                        </div>
                    </td>
                    <td>
                        <span class="status-badge status-${(client.adminStatus || client.status || 'Tax Schedule Pending').toLowerCase().replace(/\s+/g, '-')}">${client.adminStatus || client.status || 'Tax Schedule Pending'}</span>
                    </td>
                </tr>
            `;
        }).join('');

        this.attachEventListeners();
    }

    // Format service name for better display
    formatServiceName(service) {
        if (!service) return 'N/A';
        
        const serviceMap = {
            'monthly-bookkeeping': 'Monthly Bookkeeping',
            'catch-up-bookkeeping': 'Catch-Up Bookkeeping',
            'receivables-bills': 'Receivables & Bills',
            'financial-reporting': 'Financial Reporting',
            'payroll-services': 'Payroll Services',
            'fractional-cfo': 'Fractional CFO',
            'llc-formation': 'LLC Formation',
            'corporation-formation': 'Corporation Formation',
            'partnership-formation': 'Partnership Formation',
            'sole-proprietorship': 'Sole Proprietorship',
            'annual-reports': 'Annual Reports',
            'registered-agent': 'Registered Agent',
            'company-documents': 'Company Documents',
            'trademarks-copyrights': 'Trademarks & Copyrights',
            'ein-services': 'EIN Services',
            'itin-services': 'ITIN Services',
            'company-formation-non-us': 'Company Formation (Non-US)',
            'foreign-tax-withholding': 'Foreign Tax Withholding',
            'multi-national': 'Multi-National Companies',
            'tax-preparation': 'Tax Preparation',
            'tax-planning': 'Tax Planning',
            'tax-advisory': 'Tax Advisory',
            'sales-tax': 'Sales Tax Services',
            'payroll-tax': 'Payroll Tax Services',
            'accounting': 'Accounting',
            'business-incorporation': 'Business Incorporation'
        };
        
        return serviceMap[service] || service.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    }

    // Attach event listeners to table elements
    attachEventListeners() {
        // Status change handlers
        document.querySelectorAll('.status-select').forEach(select => {
            select.addEventListener('change', (e) => {
                const clientId = e.target.getAttribute('data-client-id');
                const newStatus = e.target.value;
                this.updateClientStatus(clientId, newStatus);
            });
        });
    }

    // Update client status
    async updateClientStatus(clientId, newStatus) {
        try {
            // Update local data
            const clientIndex = this.clientData.findIndex(c => c.clientId === clientId);
            if (clientIndex !== -1) {
                this.clientData[clientIndex].adminStatus = newStatus;
                this.clientData[clientIndex].lastActivity = new Date().toISOString();
                this.saveClientData();
                this.showNotification(`Client ${clientId} status updated to ${newStatus}`, 'success');
            }
        } catch (error) {
            console.error('Error updating client status:', error);
            this.showNotification('Error updating client status', 'error');
        }
    }

    // Save client data to localStorage AND NAS
    async saveClientData(syncToNas = true) {
        try {
            // 1. Save local
            safeSetItem('epaClients', JSON.stringify(this.clientData));
            
            // 2. Sync to NAS
            if (syncToNas) {
                try {
                    // Don't wait for this (fire and forget, or handle in background)
                    fetch('http://localhost:10000/api/storage/clients', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ data: this.clientData })
                    }).then(res => res.json())
                      .then(data => {
                          if (data.success) console.log('✅ Changes synced to NAS');
                          else console.warn('❌ Failed to sync to NAS:', data.error);
                      })
                      .catch(err => console.warn('❌ NAS Sync Error:', err));
                } catch (netError) {
                    // Ignore network errors during save, local is primary backup
                }
            }
        } catch (error) {
            console.error('Error saving client data:', error);
        }
    }

    // Update results info
    updateResultsInfo() {
        const resultsInfo = document.querySelector('.results-info');
        if (resultsInfo) {
            const count = this.clientData.length;
            if (count === 0) {
                resultsInfo.innerHTML = `<strong>No clients registered yet</strong> - Real-time updates enabled`;
            } else {
                resultsInfo.innerHTML = `Displaying <strong>1 to ${count} of ${count} items</strong> - Live data`;
            }
        }
    }

    // Setup event listeners
    setupEventListeners() {
        // Manual refresh button
        const refreshBtn = document.getElementById('manualRefreshBtn');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => {
                this.loadClientData();
                this.showNotification('Data refreshed', 'success');
            });
        }

        // Logout button
        const logoutBtn = document.querySelector('.logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                // Simple synchronous confirm
                if (window.confirm('Are you sure you want to logout?')) {
                    AdminSessionManager.logout();
                }
            });
        }

        // Navigation buttons
        const navButtons = document.querySelectorAll('.nav-btn:not(.logout-btn)');
        navButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const buttonText = btn.textContent.trim();
                
                switch(buttonText) {
                    case 'Home':
                        window.location.href = 'index.html';
                        break;
                    case 'Training':
                        this.showNotification('Training module coming soon', 'info');
                        break;
                    case 'View Client Status':
                        // Already on this page, just refresh data
                        this.loadClientData();
                        this.showNotification('Client data refreshed', 'success');
                        break;
                    case 'Raise a Ticket':
                        this.showNotification('Ticket system coming soon', 'info');
                        break;
                    default:
                        this.showNotification('Feature coming soon', 'info');
                }
            });
        });
    }

    // Start real-time updates using localStorage events
    startRealTimeUpdates() {
        // Listen for localStorage changes
        window.addEventListener('storage', (e) => {
            if (e.key === 'backendBroadcast') {
                this.handleBackendBroadcast(e.newValue);
            } else if (e.key === 'adminBroadcast') {
                this.handleAdminBroadcast(e.newValue);
            } else if (e.key === 'epaClients') {
                // Direct EPA clients data change
                this.loadFromLocalStorage();
                this.renderClientTable();
                this.updateResultsInfo();
                this.showNotification('Data updated from another source', 'info');
            }
        });
        
        // Check for localStorage changes every 5 seconds
        setInterval(() => {
            try {
                const stored = safeGetItem('epaClients');
                let currentData = [];
                if (stored) {
                    try {
                        currentData = JSON.parse(stored);
                    } catch (error) {
                        console.warn('Error parsing stored EPA clients:', error);
                        currentData = [];
                    }
                }
                
                if (JSON.stringify(currentData) !== JSON.stringify(this.clientData)) {
                    const previousCount = this.clientData.length;
                    this.clientData = currentData;
                    this.renderClientTable();
                    this.updateResultsInfo();
                    
                    if (currentData.length > previousCount) {
                        this.showNotification(`Local update: ${currentData.length - previousCount} new client(s) added`, 'info');
                    }
                }
            } catch (error) {
                console.warn('Error in local update check:', error);
            }
        }, 5000);

        console.log('Real-time updates started with localStorage monitoring');
    }

    // Handle backend broadcasts
    handleBackendBroadcast(broadcastDataStr) {
        if (!broadcastDataStr) return;
        
        try {
            const broadcastData = JSON.parse(broadcastDataStr);
            const { type, data, timestamp } = broadcastData;
            
            switch (type) {
                case 'step_completed':
                    this.handleStepCompletionBroadcast(data);
                    break;
                case 'status_updated':
                    this.handleStatusUpdateBroadcast(data);
                    break;
                default:
                    console.log('Unknown backend broadcast type:', type);
            }
        } catch (error) {
            console.warn('Error handling backend broadcast:', error);
        }
    }

    // Handle admin broadcasts
    handleAdminBroadcast(broadcastDataStr) {
        if (!broadcastDataStr) return;
        
        try {
            const broadcastData = JSON.parse(broadcastDataStr);
            const { type, data, timestamp } = broadcastData;
            
            switch (type) {
                case 'admin_user_activity':
                    this.handleUserActivityBroadcast(data);
                    break;
                default:
                    console.log('Unknown admin broadcast type:', type);
            }
        } catch (error) {
            console.warn('Error handling admin broadcast:', error);
        }
    }

    // Handle step completion broadcasts
    handleStepCompletionBroadcast(data) {
        const { stepName, completed, clientId, adminStatus } = data;
        
        // Update client data
        const clientIndex = this.clientData.findIndex(c => c.clientId === clientId);
        if (clientIndex !== -1) {
            this.clientData[clientIndex].adminStatus = adminStatus;
            this.clientData[clientIndex].lastActivity = new Date().toISOString();
            
            // Update specific step status
            if (stepName === 'upload-documents' && completed) {
                this.clientData[clientIndex].documents = 'uploaded';
            }
            
            // Re-render the table
            this.renderClientTable();
            
            // Show notification
            this.showNotification(
                `Client ${clientId} completed: ${stepName.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}`,
                'success'
            );
        }
    }

    // Handle status update broadcasts
    handleStatusUpdateBroadcast(data) {
        const { clientId, status } = data;
        
        // Update client data
        const clientIndex = this.clientData.findIndex(c => c.clientId === clientId);
        if (clientIndex !== -1) {
            this.clientData[clientIndex].adminStatus = status;
            this.renderClientTable();
        }
    }

    // Handle user activity broadcasts
    handleUserActivityBroadcast(data) {
        const { action, details, clientId, timestamp } = data;
        
        // Add to activity feed if it exists
        const adminActivity = document.getElementById('adminActivityFeed');
        if (adminActivity) {
            const activityItem = document.createElement('div');
            activityItem.className = 'activity-item new';
            activityItem.innerHTML = `
                <div class="activity-icon">
                    <i class="fas fa-user"></i>
                </div>
                <div class="activity-content">
                    <div class="activity-title">Client ${clientId}</div>
                    <div class="activity-description">${action}: ${details}</div>
                    <div class="activity-time">${new Date(timestamp).toLocaleTimeString()}</div>
                </div>
            `;
            
            adminActivity.insertBefore(activityItem, adminActivity.firstChild);
            
            // Remove 'new' class after animation
            setTimeout(() => {
                activityItem.classList.remove('new');
            }, 3000);
            
            // Limit activity items
            const items = adminActivity.querySelectorAll('.activity-item');
            if (items.length > 20) {
                items[items.length - 1].remove();
            }
        }
        
        // Show notification
        this.showNotification(`Client ${clientId}: ${action}`, 'info');
    }

    // Update time zones
    updateTimeZones() {
        const now = new Date();
        const timeZones = {
            'pst-time': -8,
            'mst-time': -7,
            'cst-time': -6,
            'est-time': -5,
            'ist-time': 5.5
        };

        Object.entries(timeZones).forEach(([elementId, offset]) => {
            const element = document.getElementById(elementId);
            if (element) {
                const timeInZone = new Date(now.getTime() + (offset * 60 * 60 * 1000));
                const timeString = timeInZone.toLocaleTimeString('en-US', {
                    hour12: true,
                    hour: 'numeric',
                    minute: '2-digit',
                    second: '2-digit'
                });
                element.textContent = timeString;
            }
        });
    }

    // Start time updates
    startTimeUpdates() {
        setInterval(() => {
            this.updateTimeZones();
        }, 1000);
    }

    // Show notification
    showNotification(message, type = 'info') {
        // Remove existing notifications
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }

        // Create notification
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;

        // Style notification
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '12px 20px',
            borderRadius: '4px',
            color: '#fff',
            fontWeight: '500',
            zIndex: '10000',
            opacity: '0',
            transform: 'translateX(100%)',
            transition: 'all 0.3s ease'
        });

        // Set background color
        const colors = {
            success: '#28a745',
            warning: '#ffc107',
            error: '#dc3545',
            info: '#17a2b8'
        };
        notification.style.backgroundColor = colors[type] || colors.info;

        // Add to DOM and animate
        document.body.appendChild(notification);
        setTimeout(() => {
            notification.style.opacity = '1';
            notification.style.transform = 'translateX(0)';
        }, 100);

        // Remove after delay
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
}

// Session management
class AdminSessionManager {
    static isLoggedIn() {
        console.log('Checking admin login status...');
        const session = safeGetItem('adminSession', 'sessionStorage');
        console.log('Retrieved session from storage:', session);
        
        const isLoggedIn = session !== null;
        console.log('Admin is logged in:', isLoggedIn);
        return isLoggedIn;
    }

    static getSession() {
        const session = safeGetItem('adminSession', 'sessionStorage');
        if (session) {
            try {
                return JSON.parse(session);
            } catch (error) {
                console.warn('Error parsing admin session:', error);
                return null;
            }
        }
        return null;
    }

    static logout() {
        safeRemoveItem('adminSession', 'sessionStorage');
        safeRemoveItem('adminRemembered');
        window.location.replace('signin.html');
    }

    static requireAuth() {
        console.log('AdminSessionManager.requireAuth() called');
        
        const isLoggedIn = this.isLoggedIn();
        console.log('Is logged in:', isLoggedIn);
        
        if (!isLoggedIn) {
            console.log('Not logged in, redirecting to signin.html');
            window.location.href = 'signin.html';
            return false;
        }
        
        const session = this.getSession();
        console.log('Current admin session:', session);
        
        return true;
    }
}

// Global functions for button clicks
function saveClientChanges(clientId) {
    if (window.adminPortal) {
        const statusSelect = document.querySelector(`select[data-client-id="${clientId}"]`);
        if (statusSelect) {
            window.adminPortal.updateClientStatus(clientId, statusSelect.value);
        }
    }
}

function viewClientDetails(clientId) {
    if (window.adminPortal) {
        const client = window.adminPortal.clientData.find(c => c.clientId === clientId);
        if (client) {
            showClientDetailsModal(client);
        }
    }
}

function showClientDetailsModal(client) {
    // Remove existing modal
    const existingModal = document.querySelector('.client-details-modal');
    if (existingModal) {
        existingModal.remove();
    }

    // Format registration date
    const regDate = client.registrationDate ? 
        new Date(client.registrationDate).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }) : 'N/A';

    // Create modal
    const modal = document.createElement('div');
    modal.className = 'client-details-modal';
    modal.innerHTML = `
        <div class="modal-overlay" onclick="closeClientDetailsModal()"></div>
        <div class="modal-content">
            <div class="modal-header">
                <h2><i class="fas fa-user"></i> Client Details - ${client.clientId}</h2>
                <button class="close-btn" onclick="closeClientDetailsModal()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <div class="client-info-grid">
                    <div class="info-section">
                        <h3><i class="fas fa-id-card"></i> Personal Information</h3>
                        <div class="info-row">
                            <label>Client ID:</label>
                            <span class="client-id-badge">${client.clientId}</span>
                        </div>
                        <div class="info-row">
                            <label>Full Name:</label>
                            <span>${client.fullName || (client.firstName + ' ' + client.lastName)}</span>
                        </div>
                        <div class="info-row">
                            <label>First Name:</label>
                            <span>${client.firstName || 'N/A'}</span>
                        </div>
                        <div class="info-row">
                            <label>Last Name:</label>
                            <span>${client.lastName || 'N/A'}</span>
                        </div>
                        <div class="info-row">
                            <label>Email:</label>
                            <span>${client.email}</span>
                        </div>
                        <div class="info-row">
                            <label>Phone:</label>
                            <span>${client.phone}</span>
                        </div>
                    </div>
                    
                    <div class="info-section">
                        <h3><i class="fas fa-briefcase"></i> Service Information</h3>
                        <div class="info-row">
                            <label>Selected Service:</label>
                            <span class="service-badge">${window.adminPortal.formatServiceName(client.service)}</span>
                        </div>
                        <div class="info-row">
                            <label>Registration Date:</label>
                            <span>${regDate}</span>
                        </div>
                        <div class="info-row">
                            <label>Timezone:</label>
                            <span>${client.timezone || 'EST'}</span>
                        </div>
                        <div class="info-row">
                            <label>Registration Source:</label>
                            <span>${client.registrationSource || 'Website'}</span>
                        </div>
                    </div>
                    
                    <div class="info-section">
                        <h3><i class="fas fa-tasks"></i> Status Information</h3>
                        <div class="info-row">
                            <label>Current Status:</label>
                            <span class="status-badge status-${(client.adminStatus || client.status || 'Tax Schedule Pending').toLowerCase().replace(/\s+/g, '-')}">${client.adminStatus || client.status || 'Tax Schedule Pending'}</span>
                        </div>
                        <div class="info-row">
                            <label>Payment Status:</label>
                            <span class="payment-status ${(client.paymentStatus || 'Pending').toLowerCase()}">${client.paymentStatus || 'Pending'}</span>
                        </div>
                        <div class="info-row">
                            <label>Documents:</label>
                            <span class="documents-status ${client.documents === 'pending' ? 'pending' : 'uploaded'}">${client.documents || 'Pending'}</span>
                        </div>
                        <div class="info-row">
                            <label>Profile Complete:</label>
                            <span class="${client.profileComplete ? 'complete' : 'incomplete'}">${client.profileComplete ? 'Yes' : 'No'}</span>
                        </div>
                    </div>
                    
                    <div class="info-section">
                        <h3><i class="fas fa-info-circle"></i> Technical Information</h3>
                        <div class="info-row">
                            <label>Last Activity:</label>
                            <span>${client.lastActivity ? new Date(client.lastActivity).toLocaleString() : 'N/A'}</span>
                        </div>
                        <div class="info-row">
                            <label>User Agent:</label>
                            <span class="user-agent">${client.userAgent ? client.userAgent.substring(0, 50) + '...' : 'N/A'}</span>
                        </div>
                        <div class="info-row">
                            <label>Account Status:</label>
                            <span class="${client.isActive ? 'active' : 'inactive'}">${client.isActive ? 'Active' : 'Inactive'}</span>
                        </div>
                    </div>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn-secondary" onclick="closeClientDetailsModal()">Close</button>
                <button class="btn-primary" onclick="editClientStatus('${client.clientId}')">Edit Status</button>
            </div>
        </div>
    `;

    // Add styles for modal
    const modalStyles = `
        <style>
        .client-details-modal {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            z-index: 10000;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        
        .modal-overlay {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.5);
        }
        
        .modal-content {
            background: white;
            border-radius: 8px;
            width: 90%;
            max-width: 800px;
            max-height: 90vh;
            overflow-y: auto;
            position: relative;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        }
        
        .modal-header {
            padding: 20px;
            border-bottom: 1px solid #eee;
            display: flex;
            justify-content: space-between;
            align-items: center;
            background: #f8f9fa;
        }
        
        .modal-header h2 {
            margin: 0;
            color: #333;
        }
        
        .close-btn {
            background: none;
            border: none;
            font-size: 20px;
            cursor: pointer;
            color: #666;
            padding: 5px;
        }
        
        .modal-body {
            padding: 20px;
        }
        
        .client-info-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 20px;
        }
        
        .info-section {
            border: 1px solid #eee;
            border-radius: 6px;
            padding: 15px;
        }
        
        .info-section h3 {
            margin: 0 0 15px 0;
            color: #333;
            font-size: 16px;
            border-bottom: 1px solid #eee;
            padding-bottom: 8px;
        }
        
        .info-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 10px;
            padding: 5px 0;
        }
        
        .info-row label {
            font-weight: 600;
            color: #555;
            min-width: 120px;
        }
        
        .info-row span {
            color: #333;
            text-align: right;
            flex: 1;
        }
        
        .client-id-badge {
            background: #007bff;
            color: white;
            padding: 4px 8px;
            border-radius: 4px;
            font-weight: bold;
        }
        
        .service-badge {
            background: #28a745;
            color: white;
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 12px;
        }
        
        .user-agent {
            font-size: 11px;
            color: #666;
        }
        
        .modal-footer {
            padding: 20px;
            border-top: 1px solid #eee;
            display: flex;
            justify-content: flex-end;
            gap: 10px;
            background: #f8f9fa;
        }
        
        .btn-primary, .btn-secondary {
            padding: 8px 16px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-weight: 500;
        }
        
        .btn-primary {
            background: #007bff;
            color: white;
        }
        
        .btn-secondary {
            background: #6c757d;
            color: white;
        }
        </style>
    `;

    // Add styles to head if not already added
    if (!document.querySelector('#client-modal-styles')) {
        const styleElement = document.createElement('div');
        styleElement.id = 'client-modal-styles';
        styleElement.innerHTML = modalStyles;
        document.head.appendChild(styleElement);
    }

    document.body.appendChild(modal);
}

function closeClientDetailsModal() {
    const modal = document.querySelector('.client-details-modal');
    if (modal) {
        modal.remove();
    }
}

function editClientStatus(clientId) {
    closeClientDetailsModal();
    // Scroll to the client row and highlight it
    const clientRow = document.querySelector(`tr[data-client-id="${clientId}"]`);
    if (clientRow) {
        clientRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
        clientRow.style.backgroundColor = '#fff3cd';
        setTimeout(() => {
            clientRow.style.backgroundColor = '';
        }, 3000);
        
        // Focus on the status select
        const statusSelect = clientRow.querySelector('.status-select');
        if (statusSelect) {
            statusSelect.focus();
        }
    }
}

function manualRefresh() {
    if (window.adminPortal) {
        const previousCount = window.adminPortal.clientData.length;
        window.adminPortal.loadClientData();
        const currentCount = window.adminPortal.clientData.length;
        
        if (currentCount === 0) {
            window.adminPortal.showNotification('No real user registrations found yet', 'info');
        } else if (currentCount > previousCount) {
            window.adminPortal.showNotification(`Found ${currentCount - previousCount} new registration(s)!`, 'success');
        } else {
            window.adminPortal.showNotification(`Data refreshed - ${currentCount} client(s) total`, 'success');
        }
    }
}

function manualSync() {
    if (window.adminPortal) {
        window.adminPortal.loadClientData();
        window.adminPortal.showNotification('Manual sync completed', 'success');
    }
}

// Global error handler to catch and handle any remaining errors
window.addEventListener('error', function(event) {
    console.warn('Global error caught:', event.error);
    // Don't let errors break the application
    event.preventDefault();
    return true;
});

// Handle unhandled promise rejections
window.addEventListener('unhandledrejection', function(event) {
    console.warn('Unhandled promise rejection:', event.reason);
    event.preventDefault();
});

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    try {
        // Check authentication
        if (!AdminSessionManager.requireAuth()) {
            return;
        }

        // Update user info
        const session = AdminSessionManager.getSession();
        if (session) {
            const userInfoElement = document.querySelector('.user-info');
            if (userInfoElement) {
                userInfoElement.innerHTML = `Logged in as <strong>${session.name}</strong>`;
            }
        }

        // Initialize admin portal
        window.adminPortal = new RealTimeAdminPortal();
        
        console.log('Admin portal initialized successfully (localStorage mode)');
    } catch (error) {
        console.error('Error initializing admin portal:', error);
        // Show error message to user
        document.body.innerHTML += `
            <div style="position: fixed; top: 20px; right: 20px; background: #dc3545; color: white; padding: 15px; border-radius: 5px; z-index: 10000;">
                <strong>Initialization Error:</strong> ${error.message}<br>
                <small>Check console for details. The application may not work correctly.</small>
            </div>
        `;
    }
});

// Mobile Navigation and Enhancement Functions
function toggleMobileNav() {
    const mobileNavToggle = document.getElementById('mobileNavToggle');
    const adminNav = document.getElementById('adminNav');
    
    if (mobileNavToggle && adminNav) {
        mobileNavToggle.classList.toggle('active');
        adminNav.classList.toggle('mobile-open');
        
        if (adminNav.classList.contains('mobile-open')) {
            document.body.style.overflow = 'hidden';
            document.body.style.position = 'fixed';
            document.body.style.width = '100%';
        } else {
            document.body.style.overflow = '';
            document.body.style.position = '';
            document.body.style.width = '';
        }
    }
}

function initializeMobileNavigation() {
    const mobileNavToggle = document.getElementById('mobileNavToggle');
    const adminNav = document.getElementById('adminNav');
    
    if (mobileNavToggle && adminNav) {
        mobileNavToggle.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            
            this.classList.toggle('active');
            
            if (window.innerWidth <= 768) {
                adminNav.classList.toggle('mobile-open');
                
                if (adminNav.classList.contains('mobile-open')) {
                    document.body.classList.add('mobile-nav-open');
                    document.body.style.overflow = 'hidden';
                    document.body.style.position = 'fixed';
                    document.body.style.width = '100%';
                } else {
                    document.body.classList.remove('mobile-nav-open');
                    document.body.style.overflow = '';
                    document.body.style.position = '';
                    document.body.style.width = '';
                }
            }
        });
    }
    
    // Close mobile nav when clicking outside
    document.addEventListener('click', function(event) {
        if (window.innerWidth <= 768 && adminNav && adminNav.classList.contains('mobile-open')) {
            if (!adminNav.contains(event.target) && !mobileNavToggle.contains(event.target)) {
                adminNav.classList.remove('mobile-open');
                mobileNavToggle.classList.remove('active');
                document.body.classList.remove('mobile-nav-open');
                document.body.style.overflow = '';
                document.body.style.position = '';
                document.body.style.width = '';
            }
        }
    });
    
    // Handle window resize
    window.addEventListener('resize', function() {
        if (window.innerWidth > 768) {
            if (adminNav) {
                adminNav.classList.remove('mobile-open');
            }
            if (mobileNavToggle) {
                mobileNavToggle.classList.remove('active');
            }
            document.body.classList.remove('mobile-nav-open');
            document.body.style.overflow = '';
            document.body.style.position = '';
            document.body.style.width = '';
        }
    });
}

function initializeAdminMobileTouchEnhancements() {
    const touchElements = document.querySelectorAll('.nav-btn, .search-btn, .action-btn, .assign-btn, .save-btn, .view-btn');
    
    touchElements.forEach(element => {
        element.addEventListener('touchstart', function(e) {
            this.style.transform = 'scale(0.95)';
            this.style.transition = 'transform 0.1s ease';
        }, { passive: true });
        
        element.addEventListener('touchend', function(e) {
            this.style.transform = '';
            this.style.transition = 'transform 0.3s ease';
        }, { passive: true });
    });
}

function enhanceMobileTableScroll() {
    const tableContainer = document.querySelector('.table-container');
    
    if (tableContainer && window.innerWidth <= 768) {
        const existingIndicator = tableContainer.querySelector('.mobile-scroll-indicator');
        if (existingIndicator) {
            existingIndicator.remove();
        }
        
        const scrollIndicator = document.createElement('div');
        scrollIndicator.className = 'mobile-scroll-indicator';
        scrollIndicator.innerHTML = '<i class="fas fa-arrows-alt-h"></i> Scroll horizontally to see all columns';
        
        tableContainer.insertBefore(scrollIndicator, tableContainer.firstChild);
    }
}

function fixAdminMobileViewportHeight() {
    function setViewportHeight() {
        const vh = window.innerHeight * 0.01;
        document.documentElement.style.setProperty('--vh', `${vh}px`);
    }
    
    setViewportHeight();
    window.addEventListener('resize', setViewportHeight);
    window.addEventListener('orientationchange', function() {
        setTimeout(setViewportHeight, 100);
    });
}
// Admin Dropdown and Modal Functions

// Dropdown functionality
function initializeAdminDropdown() {
    const dropdownToggle = document.getElementById('adminDropdownToggle');
    const dropdownMenu = document.getElementById('adminDropdownMenu');
    
    if (dropdownToggle && dropdownMenu) {
        dropdownToggle.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            dropdownMenu.classList.toggle('show');
        });
        
        // Close dropdown when clicking outside
        document.addEventListener('click', function(e) {
            if (!dropdownToggle.contains(e.target) && !dropdownMenu.contains(e.target)) {
                dropdownMenu.classList.remove('show');
            }
        });
    }
}

// Change Password Modal Functions
function openChangePasswordModal() {
    const modal = document.getElementById('changePasswordModal');
    if (modal) {
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
        
        // Clear form
        const form = document.getElementById('changePasswordForm');
        if (form) form.reset();
    }
    
    // Close dropdown
    const dropdownMenu = document.getElementById('adminDropdownMenu');
    if (dropdownMenu) dropdownMenu.classList.remove('show');
}

function closeChangePasswordModal() {
    const modal = document.getElementById('changePasswordModal');
    if (modal) {
        modal.classList.remove('show');
        document.body.style.overflow = 'auto';
    }
}

function handleChangePassword(event) {
    event.preventDefault();
    
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    // Validation
    if (!currentPassword || !newPassword || !confirmPassword) {
        alert('Please fill in all fields');
        return;
    }
    
    if (newPassword !== confirmPassword) {
        alert('New passwords do not match');
        return;
    }
    
    if (newPassword.length < 6) {
        alert('New password must be at least 6 characters long');
        return;
    }
    
    // Get current admin session
    const session = AdminSessionManager.getSession();
    if (!session) {
        alert('Session expired. Please login again.');
        return;
    }
    
    // Here you would typically validate the current password against stored credentials
    // For now, we'll simulate the password change
    try {
        // Update password in signin-script.js admin credentials (this is a simplified approach)
        // In a real application, this would be handled server-side
        
        alert('Password changed successfully!');
        closeChangePasswordModal();
        
        // Log the change
        console.log(`Password changed for admin: ${session.username}`);
        
    } catch (error) {
        console.error('Error changing password:', error);
        alert('Failed to change password. Please try again.');
    }
}

// Add New Admin Modal Functions
function openAddAdminModal() {
    const modal = document.getElementById('addAdminModal');
    if (modal) {
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
        
        // Clear form
        const form = document.getElementById('addAdminForm');
        if (form) form.reset();
    }
    
    // Close dropdown
    const dropdownMenu = document.getElementById('adminDropdownMenu');
    if (dropdownMenu) dropdownMenu.classList.remove('show');
}

function closeAddAdminModal() {
    const modal = document.getElementById('addAdminModal');
    if (modal) {
        modal.classList.remove('show');
        document.body.style.overflow = 'auto';
    }
}

function handleAddAdmin(event) {
    event.preventDefault();
    
    const username = document.getElementById('adminUsername').value.trim();
    const name = document.getElementById('adminName').value.trim();
    const password = document.getElementById('adminPassword').value;
    const role = document.getElementById('adminRole').value;
    
    // Validation
    if (!username || !name || !password || !role) {
        alert('Please fill in all fields');
        return;
    }
    
    if (password.length < 6) {
        alert('Password must be at least 6 characters long');
        return;
    }
    
    if (username.length < 3) {
        alert('Username must be at least 3 characters long');
        return;
    }
    
    // Check if username already exists (simplified check)
    const existingAdmins = ['admin', 'jagadesh', 'superadmin'];
    if (existingAdmins.includes(username.toLowerCase())) {
        alert('Username already exists. Please choose a different username.');
        return;
    }
    
    try {
        // In a real application, this would be handled server-side
        // For now, we'll simulate adding the admin
        
        const newAdmin = {
            username: username,
            name: name,
            password: password,
            role: role,
            createdAt: new Date().toISOString(),
            createdBy: AdminSessionManager.getSession()?.username || 'unknown'
        };
        
        // Store in localStorage for demonstration (in production, use proper backend)
        let adminList = [];
        try {
            const stored = localStorage.getItem('adminUsers');
            if (stored) {
                adminList = JSON.parse(stored);
            }
        } catch (error) {
            console.warn('Error loading admin list:', error);
        }
        
        adminList.push(newAdmin);
        localStorage.setItem('adminUsers', JSON.stringify(adminList));
        
        alert(`Admin "${name}" (${username}) has been added successfully!`);
        closeAddAdminModal();
        
        // Log the addition
        console.log('New admin added:', newAdmin);
        
    } catch (error) {
        console.error('Error adding admin:', error);
        alert('Failed to add admin. Please try again.');
    }
}

// Logout confirmation
function confirmLogout() {
    if (confirm('Are you sure you want to logout?')) {
        AdminSessionManager.logout();
    }
    
    // Close dropdown
    const dropdownMenu = document.getElementById('adminDropdownMenu');
    if (dropdownMenu) dropdownMenu.classList.remove('show');
}

// Initialize modal event listeners
function initializeModalEventListeners() {
    // Change Password Form
    const changePasswordForm = document.getElementById('changePasswordForm');
    if (changePasswordForm) {
        changePasswordForm.addEventListener('submit', handleChangePassword);
    }
    
    // Add Admin Form
    const addAdminForm = document.getElementById('addAdminForm');
    if (addAdminForm) {
        addAdminForm.addEventListener('submit', handleAddAdmin);
    }
    
    // Close modals when clicking outside
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                if (modal.id === 'changePasswordModal') {
                    closeChangePasswordModal();
                } else if (modal.id === 'addAdminModal') {
                    closeAddAdminModal();
                }
            }
        });
    });
    
    // ESC key to close modals
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeChangePasswordModal();
            closeAddAdminModal();
        }
    });
}

// ==========================================
// DOCUMENT UPLOAD FUNCTIONS
// ==========================================

function openUploadDocumentModal() {
    const modal = document.getElementById('uploadDocumentModal');
    if (modal) {
        modal.style.display = 'block';
        // Reset form
        const form = document.getElementById('uploadDocumentForm');
        if(form) form.reset();
        document.getElementById('uploadClientName').value = '';
    }
}

function closeUploadDocumentModal() {
    const modal = document.getElementById('uploadDocumentModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

function autoFillClientName() {
    const clientIdInput = document.getElementById('uploadClientId');
    const clientNameInput = document.getElementById('uploadClientName');
    
    if (clientIdInput && clientNameInput && window.adminPortal) {
        const clientId = clientIdInput.value.trim();
        const client = window.adminPortal.clientData.find(c => c.clientId === clientId);
        
        if (client) {
            clientNameInput.value = client.fullName || (client.firstName + ' ' + client.lastName);
            clientNameInput.style.borderColor = '#28a745';
        } else {
            clientNameInput.value = '';
            clientNameInput.style.borderColor = '#ced4da';
        }
    }
}

// Initialize Document Upload Form Listener
document.addEventListener('DOMContentLoaded', function() {
    const uploadForm = document.getElementById('uploadDocumentForm');
    if (uploadForm) {
        uploadForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const clientId = document.getElementById('uploadClientId').value.trim();
            const fileInput = document.getElementById('uploadFile');
            const message = document.getElementById('uploadMessage').value.trim();
            
            if (!clientId || fileInput.files.length === 0) {
                alert('Please fill in all required fields.');
                return;
            }
            
            // Verify client exists
            if (window.adminPortal) {
                const client = window.adminPortal.clientData.find(c => c.clientId === clientId);
                if (!client) {
                    alert('Invalid Client ID. Please verify the ID.');
                    return;
                }
            }
            
            const file = fileInput.files[0];
            const fileName = file.name;
            const fileSize = formatFileSize(file.size); 
            
            // Store document metadata in localStorage
            // Data Structure: epa_client_documents = { "EPA001": [ { ... } ] }
            let allDocuments = {};
            try {
                const storedByType = localStorage.getItem('epa_client_documents');
                if (storedByType) {
                    allDocuments = JSON.parse(storedByType);
                }
            } catch (err) {
                console.error('Error reading documents store', err);
            }
            
            if (!allDocuments[clientId]) {
                allDocuments[clientId] = [];
            }
            
            // Create a record
            const newDoc = {
                id: 'doc_' + Date.now(),
                name: fileName,
                type: file.type || 'application/octet-stream',
                size: fileSize || 'Unknown',
                uploadDate: new Date().toISOString(),
                message: message,
                status: 'Available',
                uploader: 'Admin'
            };
            
            allDocuments[clientId].push(newDoc);
            
            try {
                localStorage.setItem('epa_client_documents', JSON.stringify(allDocuments));
                
                alert(`Document "${fileName}" linked to client ${clientId} successfully!`);
                closeUploadDocumentModal();
                
                if (window.adminPortal) {
                     window.adminPortal.showNotification(`Document uploaded for ${clientId}`, 'success');
                }
                
            } catch (err) {
                console.error('Error saving document', err);
                alert('Failed to save document record.');
            }
        });
    }
});

// Helper for file size if not exists
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}