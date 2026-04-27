// Enhanced Reset Password Script with SMTP Integration

let resetToken = null;
let userEmail = null;

document.addEventListener('DOMContentLoaded', function() {
    // Get token from URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    resetToken = urlParams.get('token');
    
    if (!resetToken) {
        showInvalidToken();
        return;
    }
    
    // Verify token with server
    verifyResetToken(resetToken);
    
    // Initialize form handlers
    initializeForm();
});

async function verifyResetToken(token) {
    try {
        const result = await window.epaEmailService.verifyResetToken(token);
        
        if (result.success) {
            userEmail = result.email;
            showResetForm();
        } else {
            showInvalidToken();
        }
        
    } catch (error) {
        console.error('Token verification error:', error);
        showInvalidToken();
    }
}

function showInvalidToken() {
    document.getElementById('resetFormSection').style.display = 'none';
    document.getElementById('invalidTokenSection').style.display = 'block';
}

function showResetForm() {
    document.getElementById('resetFormSection').style.display = 'block';
    document.getElementById('invalidTokenSection').style.display = 'none';
}

function initializeForm() {
    const resetForm = document.getElementById('resetPasswordForm');
    const newPasswordInput = document.getElementById('newPassword');
    const confirmPasswordInput = document.getElementById('confirmPassword');
    
    if (resetForm) {
        resetForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const newPassword = newPasswordInput.value;
            const confirmPassword = confirmPasswordInput.value;
            
            // Validate passwords
            if (!validatePasswords(newPassword, confirmPassword)) {
                return;
            }
            
            hideError();
            await resetPassword(newPassword);
        });
    }
    
    // Password strength checking
    if (newPasswordInput) {
        newPasswordInput.addEventListener('input', function() {
            checkPasswordStrength(this.value);
            updatePasswordRequirements(this.value);
            hideError();
        });
    }
    
    // Confirm password validation
    if (confirmPasswordInput) {
        confirmPasswordInput.addEventListener('input', function() {
            hideError();
        });
    }
}

function validatePasswords(newPassword, confirmPassword) {
    if (!newPassword || !confirmPassword) {
        showError('Please fill in both password fields');
        return false;
    }
    
    if (newPassword.length < 8) {
        showError('Password must be at least 8 characters long');
        return false;
    }
    
    if (newPassword !== confirmPassword) {
        showError('Passwords do not match');
        return false;
    }
    
    // Check password strength requirements
    const requirements = getPasswordRequirements(newPassword);
    if (!requirements.isStrong) {
        showError('Password does not meet all requirements');
        return false;
    }
    
    return true;
}

function checkPasswordStrength(password) {
    const strengthIndicator = document.getElementById('passwordStrength');
    
    if (!password) {
        strengthIndicator.classList.remove('show');
        return;
    }
    
    const requirements = getPasswordRequirements(password);
    let strength = 'weak';
    let message = 'Weak password';
    
    if (requirements.score >= 4) {
        strength = 'strong';
        message = 'Strong password';
    } else if (requirements.score >= 2) {
        strength = 'medium';
        message = 'Medium strength password';
    }
    
    strengthIndicator.className = `password-strength show ${strength}`;
    strengthIndicator.textContent = message;
}

function updatePasswordRequirements(password) {
    const requirements = getPasswordRequirements(password);
    
    document.getElementById('req-length').className = requirements.hasLength ? 'valid' : '';
    document.getElementById('req-uppercase').className = requirements.hasUppercase ? 'valid' : '';
    document.getElementById('req-lowercase').className = requirements.hasLowercase ? 'valid' : '';
    document.getElementById('req-number').className = requirements.hasNumber ? 'valid' : '';
    document.getElementById('req-special').className = requirements.hasSpecial ? 'valid' : '';
}

function getPasswordRequirements(password) {
    const hasLength = password.length >= 8;
    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasNumber = /\d/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    
    const score = [hasLength, hasUppercase, hasLowercase, hasNumber, hasSpecial].filter(Boolean).length;
    const isStrong = score >= 4;
    
    return {
        hasLength,
        hasUppercase,
        hasLowercase,
        hasNumber,
        hasSpecial,
        score,
        isStrong
    };
}

function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    const icon = document.getElementById(inputId + 'ToggleIcon');
    
    if (input.type === 'password') {
        input.type = 'text';
        icon.className = 'fas fa-eye-slash';
    } else {
        input.type = 'password';
        icon.className = 'fas fa-eye';
    }
}

function showError(message) {
    const errorMessage = document.getElementById('errorMessage');
    const errorText = document.getElementById('errorText');
    
    if (errorMessage && errorText) {
        errorText.textContent = message;
        errorMessage.classList.add('show');
    }
}

function hideError() {
    const errorMessage = document.getElementById('errorMessage');
    if (errorMessage) {
        errorMessage.classList.remove('show');
    }
}

function showLoading() {
    const submitBtn = document.getElementById('submitBtn');
    const btnText = submitBtn.querySelector('.btn-text');
    const loadingSpinner = submitBtn.querySelector('.loading-spinner');
    
    if (btnText && loadingSpinner) {
        btnText.style.display = 'none';
        loadingSpinner.classList.add('show');
    }
    
    submitBtn.disabled = true;
}

function hideLoading() {
    const submitBtn = document.getElementById('submitBtn');
    const btnText = submitBtn.querySelector('.btn-text');
    const loadingSpinner = submitBtn.querySelector('.loading-spinner');
    
    if (btnText && loadingSpinner) {
        btnText.style.display = 'inline';
        loadingSpinner.classList.remove('show');
    }
    
    submitBtn.disabled = false;
}

function showSuccessSection() {
    document.getElementById('resetFormSection').style.display = 'none';
    document.getElementById('successSection').classList.add('show');
}

async function resetPassword(newPassword) {
    showLoading();
    
    try {
        // Load Simple Auth to update the password
        if (!window.simpleAuth) {
            await loadSimpleAuth();
        }
        
        // Update password using Simple Auth
        const result = await window.simpleAuth.resetPassword(userEmail, newPassword);
        
        if (result.success) {
            showSuccessSection();
            
            // Show notification
            showNotification('success', 'Password Reset Successful!', 
                'Your password has been successfully reset. You can now sign in with your new password.');
                
            // Auto redirect after 5 seconds
            setTimeout(() => {
                window.location.href = 'signin.html';
            }, 5000);
        } else {
            showError(result.error || 'Failed to reset password. Please try again.');
        }
        
    } catch (error) {
        console.error('Password reset error:', error);
        showError('Network error. Please check your connection and try again.');
    } finally {
        hideLoading();
    }
}

// Load Simple Auth dynamically
function loadSimpleAuth() {
    return new Promise((resolve, reject) => {
        if (window.simpleAuth) {
            resolve();
            return;
        }
        
        const script = document.createElement('script');
        script.src = 'simple-auth.js';
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('Failed to load simple-auth.js'));
        document.head.appendChild(script);
    });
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
            <p>${message}</p>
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
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(style);
    }
    
    // Add to page
    document.body.appendChild(notification);
    
    // Auto remove after 6 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'slideOutRight 0.3s ease-in';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }
    }, 6000);
}