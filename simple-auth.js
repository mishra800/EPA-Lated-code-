// Simple Authentication System - No Firebase
class SimpleAuthService {
    constructor() {
        this.users = this.loadUsers();
        this.currentUser = this.loadCurrentUser();
    }

    // Load users from localStorage
    loadUsers() {
        try {
            const users = localStorage.getItem('epa_users');
            return users ? JSON.parse(users) : [];
        } catch (error) {
            console.warn('Error loading users:', error);
            return [];
        }
    }

    // Save users to localStorage
    saveUsers() {
        try {
            localStorage.setItem('epa_users', JSON.stringify(this.users));
        } catch (error) {
            console.warn('Error saving users:', error);
        }
    }

    // Load current user from localStorage
    loadCurrentUser() {
        try {
            const user = localStorage.getItem('epa_current_user');
            return user ? JSON.parse(user) : null;
        } catch (error) {
            console.warn('Error loading current user:', error);
            return null;
        }
    }

    // Save current user to localStorage
    saveCurrentUser(user) {
        try {
            localStorage.setItem('epa_current_user', JSON.stringify(user));
            this.currentUser = user;
        } catch (error) {
            console.warn('Error saving current user:', error);
        }
    }

    // Generate unique client ID in EPA001 format
    generateClientId() {
        // Get existing client IDs to find the next number
        const existingIds = this.users.map(user => user.clientId).filter(id => id && id.startsWith('EPA'));
        
        // Extract numbers from existing IDs
        const existingNumbers = existingIds.map(id => {
            const match = id.match(/EPA(\d+)/);
            return match ? parseInt(match[1]) : 0;
        });
        
        // Find the next available number
        const nextNumber = existingNumbers.length > 0 ? Math.max(...existingNumbers) + 1 : 1;
        
        // Format as EPA001, EPA002, etc.
        return `EPA${nextNumber.toString().padStart(3, '0')}`;
    }

    // Register new user
    async registerUser(userData) {
        try {
            const { email, password, firstName, lastName, phone, countryCode, service } = userData;
            
            // Check if user already exists
            const existingUser = this.users.find(user => user.email === email);
            if (existingUser) {
                return {
                    success: false,
                    error: 'Email already registered. Please use a different email or sign in.'
                };
            }

            // Generate client ID
            const clientId = this.generateClientId();

            // Create user object
            const newUser = {
                id: Date.now().toString(),
                clientId: clientId,
                firstName: firstName,
                lastName: lastName,
                fullName: `${firstName} ${lastName}`,
                email: email,
                password: password, // In production, this should be hashed
                phone: countryCode + phone,
                countryCode: countryCode,
                phoneNumber: phone,
                service: service,
                registrationDate: new Date().toISOString(),
                registrationTime: new Date().toLocaleString(),
                status: 'active',
                adminStatus: 'Tax Schedule Pending',
                paymentStatus: 'Pending',
                timezone: 'EST',
                documents: 'pending',
                documentCount: 0,
                lastActivity: new Date().toISOString(),
                isActive: true,
                profileComplete: false,
                registrationSource: 'Website'
            };

            // Add user to users array
            this.users.push(newUser);
            this.saveUsers();

            // Set as current user
            this.saveCurrentUser(newUser);

            // Update localStorage for backward compatibility
            this.syncToLocalStorage(newUser);

            return {
                success: true,
                user: newUser,
                clientData: newUser
            };

        } catch (error) {
            console.error('Registration error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    // Sign in user
    async signInUser(email, password) {
        try {
            // Find user
            const user = this.users.find(u => u.email === email && u.password === password);
            
            if (!user) {
                return {
                    success: false,
                    error: 'Invalid email or password'
                };
            }

            // Update last activity
            user.lastActivity = new Date().toISOString();
            this.saveUsers();

            // Set as current user
            this.saveCurrentUser(user);

            // Sync to localStorage for backward compatibility
            this.syncToLocalStorage(user);

            return {
                success: true,
                user: user,
                clientData: user
            };

        } catch (error) {
            console.error('Sign in error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    // Sign out user
    async signOutUser() {
        try {
            this.currentUser = null;
            localStorage.removeItem('epa_current_user');
            this.clearLocalStorage();
            return { success: true };
        } catch (error) {
            console.error('Sign out error:', error);
            return { success: false, error: error.message };
        }
    }

    // Get current user
    getCurrentUser() {
        return this.currentUser;
    }

    // Check if user is authenticated
    isAuthenticated() {
        return this.currentUser !== null;
    }

    // Get user by email
    getUserByEmail(email) {
        return this.users.find(user => user.email === email);
    }

    // Update user data
    async updateUserData(updates) {
        if (!this.currentUser) return { success: false, error: 'No user logged in' };

        try {
            // Find and update user in users array
            const userIndex = this.users.findIndex(u => u.id === this.currentUser.id);
            if (userIndex !== -1) {
                this.users[userIndex] = { ...this.users[userIndex], ...updates, lastActivity: new Date().toISOString() };
                this.saveUsers();
                
                // Update current user
                this.saveCurrentUser(this.users[userIndex]);
                this.syncToLocalStorage(this.users[userIndex]);
            }

            return { success: true };
        } catch (error) {
            console.error('Error updating user data:', error);
            return { success: false, error: error.message };
        }
    }

    // Sync user data to localStorage for backward compatibility
    syncToLocalStorage(userData) {
        try {
            // Create comprehensive user data object
            const userSession = {
                clientId: userData.clientId,
                email: userData.email,
                firstName: userData.firstName,
                lastName: userData.lastName,
                fullName: userData.fullName,
                year: new Date().getFullYear(),
                isLoggedIn: true,
                loginTime: new Date().toISOString(),
                service: userData.service,
                id: userData.id
            };

            // Set session data
            localStorage.setItem('epa_user', JSON.stringify(userSession));
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('userEmail', userData.email);
            localStorage.setItem('currentClientId', userData.clientId);
            localStorage.setItem('userFullName', userData.fullName);

            // Update EPA clients array for admin portal compatibility
            let epaClients = [];
            const existingClients = localStorage.getItem('epaClients');
            if (existingClients) {
                try {
                    epaClients = JSON.parse(existingClients);
                } catch (error) {
                    console.warn('Error parsing existing EPA clients:', error);
                    epaClients = [];
                }
            }

            // Check if user already exists in array
            const existingIndex = epaClients.findIndex(client => client.email === userData.email);
            if (existingIndex !== -1) {
                // Update existing user
                epaClients[existingIndex] = userData;
            } else {
                // Add new user
                epaClients.push(userData);
            }

            localStorage.setItem('epaClients', JSON.stringify(epaClients));

        } catch (error) {
            console.warn('Error syncing to localStorage:', error);
        }
    }

    // Clear localStorage
    clearLocalStorage() {
        try {
            localStorage.removeItem('epa_user');
            localStorage.removeItem('isLoggedIn');
            localStorage.removeItem('userEmail');
            localStorage.removeItem('currentClientId');
            localStorage.removeItem('userFullName');
            sessionStorage.clear();
        } catch (error) {
            console.warn('Error clearing localStorage:', error);
        }
    }

    // Get all users (for admin)
    getAllUsers() {
        return this.users;
    }

    // Reset password (simple implementation)
    async resetPassword(email, newPassword) {
        try {
            const userIndex = this.users.findIndex(u => u.email === email);
            if (userIndex === -1) {
                return { success: false, error: 'User not found' };
            }

            this.users[userIndex].password = newPassword;
            this.saveUsers();

            return { success: true };
        } catch (error) {
            console.error('Password reset error:', error);
            return { success: false, error: error.message };
        }
    }
}

// Create and make available globally
window.simpleAuth = new SimpleAuthService();

// Also create a global reference for backward compatibility
if (typeof window !== 'undefined') {
    window.SimpleAuthService = SimpleAuthService;
}