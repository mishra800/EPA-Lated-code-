// Registration Script - Pure localStorage Version (No Firebase)

// Safe storage access functions (kept for backward compatibility)
function safeGetItem(key, storage = 'localStorage') {
    try {
        const storageObj = storage === 'localStorage' ? localStorage : sessionStorage;
        return storageObj.getItem(key);
    } catch (error) {
        console.warn(`Storage access blocked for ${storage}:`, error);
        return null;
    }
}

function safeSetItem(key, value, storage = 'localStorage') {
    try {
        const storageObj = storage === 'localStorage' ? localStorage : sessionStorage;
        storageObj.setItem(key, value);
        return true;
    } catch (error) {
        console.warn(`Storage access blocked for ${storage}:`, error);
        return false;
    }
}

function safeRemoveItem(key, storage = 'localStorage') {
    try {
        const storageObj = storage === 'localStorage' ? localStorage : sessionStorage;
        storageObj.removeItem(key);
        return true;
    } catch (error) {
        console.warn(`Storage access blocked for ${storage}:`, error);
        return false;
    }
}

// Generate fallback client ID if email service fails
async function generateFallbackClientId() {
    try {
        const response = await fetch('/api/generate-client-id', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        const result = await response.json();
        
        if (result.success) {
            return result.clientId;
        } else {
            // Generate EPA001 format fallback
            const stored = localStorage.getItem('epaClients');
            let existingIds = [];
            
            if (stored) {
                try {
                    const clients = JSON.parse(stored);
                    existingIds = clients.map(c => c.clientId).filter(id => id && id.startsWith('EPA'));
                } catch (error) {
                    console.warn('Error parsing existing clients:', error);
                }
            }
            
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
    } catch (error) {
        console.error('Fallback client ID generation failed:', error);
        
        // Final fallback - generate EPA001 format
        const stored = localStorage.getItem('epaClients');
        let existingIds = [];
        
        if (stored) {
            try {
                const clients = JSON.parse(stored);
                existingIds = clients.map(c => c.clientId).filter(id => id && id.startsWith('EPA'));
            } catch (error) {
                console.warn('Error parsing existing clients:', error);
            }
        }
        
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
}

document.addEventListener('DOMContentLoaded', function() {
    // Mobile number validation
    const mobileInput = document.getElementById('mobileInput');
    const countryCodeDropdown = document.getElementById('countryCode');
    const mobileError = document.getElementById('mobileError');
    const mobileContainer = mobileInput?.closest('.mobile-input-container');

    if (mobileInput && countryCodeDropdown) {
        // Initially disable the phone input
        mobileInput.disabled = true;
        mobileInput.placeholder = "Select country code first";

        // Enable/disable phone input based on country code selection
        countryCodeDropdown.addEventListener('change', function() {
            if (this.value) {
                mobileInput.disabled = false;
                mobileInput.placeholder = "Enter your 10 digit mobile number";
                mobileInput.focus();
            } else {
                mobileInput.disabled = true;
                mobileInput.placeholder = "Select country code first";
                mobileInput.value = "";
            }
            validateMobileNumber();
        });

        // Only allow numbers
        mobileInput.addEventListener('input', function(e) {
            // Remove any non-digit characters
            this.value = this.value.replace(/\D/g, '');
            
            // Limit to 10 digits
            if (this.value.length > 10) {
                this.value = this.value.slice(0, 10);
            }
            
            // Validate in real-time
            validateMobileNumber();
        });

        // Validate on blur
        mobileInput.addEventListener('blur', validateMobileNumber);

        // Prevent paste of non-numeric content
        mobileInput.addEventListener('paste', function(e) {
            e.preventDefault();
            const clipboardData = e.clipboardData || (window.clipboardData || null);
            if (clipboardData) {
                const paste = clipboardData.getData('text');
                const numericPaste = paste.replace(/\D/g, '').slice(0, 10);
                this.value = numericPaste;
                validateMobileNumber();
            }
        });
    }

    function validateMobileNumber() {
        if (!mobileInput || !mobileError || !mobileContainer) return true;

        const value = mobileInput.value.trim();
        const countryCode = countryCodeDropdown ? countryCodeDropdown.value : '';
        
        // Remove any existing validation classes
        mobileContainer.classList.remove('error', 'success');
        mobileError.style.display = 'none';

        // If no country code selected, show error
        if (!countryCode) {
            if (value) {
                showMobileError('Please select a country code first');
                return false;
            }
            return true;
        }

        if (value === '') {
            return true; // Empty is okay, required validation will handle it
        }

        // Check if it's exactly 10 digits
        if (value.length !== 10) {
            showMobileError('Mobile number must be exactly 10 digits');
            return false;
        }

        // Validate based on country code
        if (countryCode === '+91') {
            // Indian mobile number validation (starts with 6-9)
            if (!/^[6-9]\d{9}$/.test(value)) {
                showMobileError('Please enter a valid Indian mobile number (starts with 6-9)');
                return false;
            }
        } else if (countryCode === '+1') {
            // US/Canada mobile number validation (area code can't start with 0 or 1)
            if (!/^[2-9]\d{2}[2-9]\d{6}$/.test(value)) {
                showMobileError('Please enter a valid US/Canada phone number');
                return false;
            }
        }

        // Valid mobile number
        mobileContainer.classList.add('success');
        return true;
    }

    function showMobileError(message) {
        if (!mobileError || !mobileContainer) return;
        
        mobileContainer.classList.add('error');
        mobileError.querySelector('span').textContent = message;
        mobileError.style.display = 'flex';
    }

    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            // Validate mobile number before submission
            if (!validateMobileNumber()) {
                return;
            }
            
            // Get form data
            const name = this.name.value.trim();
            const email = this.email.value.trim();
            const phone = this.phone.value.trim();
            const countryCode = this.countryCode ? this.countryCode.value : '';
            const password = this.password.value;
            const service = this.service.value;
            
            // Validate
            if (!name || !email || !phone || !password || !service) {
                alert('❌ Please fill in all fields');
                return;
            }

            // Validate country code selection
            if (!countryCode) {
                alert('❌ Please select a country code');
                return;
            }
            
            // Show loading state
            const submitBtn = this.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Creating Account...';
            submitBtn.disabled = true;
            
            try {
                // Check if Simple Auth is loaded
                if (!window.simpleAuth) {
                    alert('❌ Authentication system is not loaded. Please refresh the page and try again.');
                    return;
                }

                // Check if this is an admin login attempt (admin email patterns)
                const adminEmails = ['admin@epa.com', 'admin@evolvepa.in', 'jagadesh@epa.com', 'superadmin@epa.com'];
                const adminCredentials = [
                    { email: 'admin@epa.com', password: 'admin123', name: 'Administrator' },
                    { email: 'admin@evolvepa.in', password: 'admin123', name: 'Administrator' },
                    { email: 'jagadesh@epa.com', password: 'jagadesh123', name: 'Jagadesh' },
                    { email: 'superadmin@epa.com', password: 'super123', name: 'Super Admin' }
                ];

                if (adminEmails.includes(email.toLowerCase())) {
                    // This is an admin login attempt
                    const adminUser = adminCredentials.find(
                        cred => cred.email.toLowerCase() === email.toLowerCase() && 
                               cred.password === password
                    );
                    
                    if (adminUser) {
                        // Store admin session
                        const sessionData = {
                            username: adminUser.email.split('@')[0],
                            name: adminUser.name,
                            loginTime: new Date().toISOString(),
                            rememberMe: false
                        };
                        
                        try {
                            sessionStorage.setItem('adminSession', JSON.stringify(sessionData));
                            alert(`✅ Admin Login Successful!\n\nWelcome ${adminUser.name}!\n\nRedirecting to Admin Portal...`);
                            
                            // Redirect to admin portal
                            setTimeout(() => {
                                window.location.href = 'admin-portal.html';
                            }, 2000);
                            return;
                        } catch (error) {
                            alert('❌ Failed to store admin session. Please try again.');
                            return;
                        }
                    } else {
                        alert('❌ Invalid admin credentials. Please check your email and password.');
                        return;
                    }
                }

                // Regular user registration
                // Prepare user data
                const userData = {
                    firstName: name.split(' ')[0],
                    lastName: name.split(' ').slice(1).join(' ') || '',
                    email: email,
                    password: password,
                    phone: phone,
                    countryCode: countryCode,
                    service: service
                };

                // Register user with Simple Auth
                const result = await window.simpleAuth.registerUser(userData);
                
                if (result.success) {
                    // Send welcome email with client ID
                    try {
                        const emailResult = await window.epaEmailService.sendWelcomeEmail(userData);
                        
                        if (emailResult.success) {
                            // Update user data with the client ID from email service
                            result.clientData.clientId = emailResult.clientId;
                            
                            // Show success message with email confirmation
                            showRegistrationSuccess({
                                name: name,
                                email: email,
                                clientId: emailResult.clientId,
                                emailSent: true
                            });
                        } else {
                            // Registration successful but email failed
                            const clientId = await generateFallbackClientId();
                            result.clientData.clientId = clientId;
                            
                            showRegistrationSuccess({
                                name: name,
                                email: email,
                                clientId: clientId,
                                emailSent: false,
                                emailError: emailResult.error
                            });
                        }
                    } catch (emailError) {
                        console.error('Email service error:', emailError);
                        const clientId = await generateFallbackClientId();
                        result.clientData.clientId = clientId;
                        
                        showRegistrationSuccess({
                            name: name,
                            email: email,
                            clientId: clientId,
                            emailSent: false,
                            emailError: 'Network error'
                        });
                    }
                    
                    // Clear form
                    this.reset();
                    
                    // Redirect to dashboard
                    setTimeout(() => {
                        window.location.href = 'dashboard.html';
                    }, 3000);
                } else {
                    // Handle authentication errors
                    let errorMessage = result.error;
                    if (errorMessage.includes('email-already-in-use') || errorMessage.includes('Email already exists')) {
                        errorMessage = 'Email already registered. Please use a different email or sign in.';
                    } else if (errorMessage.includes('weak-password')) {
                        errorMessage = 'Password is too weak. Please use at least 6 characters.';
                    } else if (errorMessage.includes('invalid-email')) {
                        errorMessage = 'Please enter a valid email address.';
                    }
                    
                    alert(`❌ Registration failed: ${errorMessage}`);
                }
                
            } catch (error) {
                console.error('Registration error:', error);
                alert('❌ Registration failed. Please try again.');
            } finally {
                // Reset button state
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        });
    }
});

// Enhanced registration success notification
function showRegistrationSuccess(data) {
    const { name, email, clientId, emailSent, emailError, simulationMode, simulationReason } = data;
    
    let message = `✅ Registration Successful!\n\n`;
    message += `Welcome ${name}!\n`;
    message += `Client ID: ${clientId}\n`;
    message += `Email: ${email}\n\n`;
    
    if (emailSent) {
        message += `📧 Welcome email sent successfully!\n`;
        message += `Please check your email inbox for account details and next steps.\n\n`;
    } else if (simulationMode) {
        message += `⚠️ EMAIL SIMULATION MODE ACTIVE\n\n`;
        message += `Your account is created and ready to use, but emails are not being sent.\n\n`;
        message += `Why? ${simulationReason || 'EmailJS not configured'}\n\n`;
        message += `To receive real emails:\n`;
        message += `1. Open browser console (F12) to see generated OTP codes\n`;
        message += `2. Or configure EmailJS for real email sending\n`;
        message += `3. Check EMAILJS_SETUP_GUIDE.md for setup instructions\n\n`;
    } else {
        message += `⚠️ Welcome email could not be sent`;
        if (emailError) {
            message += ` (${emailError})`;
        }
        message += `\nBut your account is active and ready to use!\n\n`;
    }
    
    message += `You are now logged in and will be redirected to your dashboard.`;
    
    // Show enhanced notification
    showNotification('success', 'Registration Successful!', message);
    
    // Also show browser alert for immediate feedback
    alert(message);
}

// Enhanced notification system
function showNotification(type, title, message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `epa-notification ${type}`;
    notification.innerHTML = `
        <div class="notification-header">
            <div class="notification-icon">
                ${type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'}
            </div>
            <h4>${title}</h4>
            <button class="notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
        </div>
        <div class="notification-body">
            <p>${message.replace(/\n/g, '<br>')}</p>
        </div>
    `;
    
    // Add styles if not already added
    if (!document.getElementById('epa-notification-styles')) {
        const style = document.createElement('style');
        style.id = 'epa-notification-styles';
        style.textContent = `
            .epa-notification {
                position: fixed;
                top: 20px;
                right: 20px;
                max-width: 400px;
                background: white;
                border-radius: 12px;
                box-shadow: 0 8px 32px rgba(0,0,0,0.12);
                z-index: 10000;
                animation: slideInRight 0.3s ease-out;
                border-left: 4px solid #10b981;
            }
            .epa-notification.error {
                border-left-color: #ef4444;
            }
            .epa-notification.warning {
                border-left-color: #f59e0b;
            }
            .notification-header {
                display: flex;
                align-items: center;
                padding: 15px 20px 10px;
                border-bottom: 1px solid #e5e7eb;
            }
            .notification-icon {
                font-size: 20px;
                margin-right: 10px;
            }
            .notification-header h4 {
                flex: 1;
                margin: 0;
                font-size: 16px;
                font-weight: 600;
                color: #1f2937;
            }
            .notification-close {
                background: none;
                border: none;
                font-size: 20px;
                cursor: pointer;
                color: #6b7280;
                padding: 0;
                width: 24px;
                height: 24px;
                display: flex;
                align-items: center;
                justify-content: center;
                border-radius: 4px;
            }
            .notification-close:hover {
                background: #f3f4f6;
                color: #374151;
            }
            .notification-body {
                padding: 10px 20px 20px;
            }
            .notification-body p {
                margin: 0;
                font-size: 14px;
                line-height: 1.5;
                color: #4b5563;
            }
            @keyframes slideInRight {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            @keyframes slideOutRight {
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
    }
    
    // Add to page
    document.body.appendChild(notification);
    
    // Auto remove after 8 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-in';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 8000);
}