// Enhanced Forgot Password Script with SMTP Integration

document.addEventListener('DOMContentLoaded', function() {
    const forgotPasswordForm = document.getElementById('forgotPasswordForm');
    const emailInput = document.getElementById('email');
    const submitBtn = document.getElementById('submitBtn');
    const errorMessage = document.getElementById('errorMessage');
    const errorText = document.getElementById('errorText');
    
    if (forgotPasswordForm) {
        forgotPasswordForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const email = emailInput.value.trim();
            
            // Validate email
            if (!email) {
                showError('Please enter your email address');
                return;
            }
            
            if (!validateEmail(email)) {
                showError('Please enter a valid email address');
                return;
            }
            
            hideError();
            await sendPasswordReset(email);
        });
    }
    
    // Email validation on input
    if (emailInput) {
        emailInput.addEventListener('input', function() {
            hideError();
        });
        
        emailInput.addEventListener('blur', function() {
            const email = this.value.trim();
            if (email && !validateEmail(email)) {
                showError('Please enter a valid email address');
            }
        });
    }
});

function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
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

function showSuccessSection(email) {
    document.getElementById('formSection').style.display = 'none';
    document.getElementById('successSection').classList.add('show');
    document.getElementById('sentEmail').textContent = email;
}

function showFormSection() {
    document.getElementById('formSection').style.display = 'block';
    document.getElementById('successSection').classList.remove('show');
    document.getElementById('email').value = '';
    hideError();
}

async function sendPasswordReset(email) {
    showLoading();
    
    try {
        const result = await window.epaEmailService.sendPasswordReset(email);
        
        if (result.success) {
            showSuccessSection(email);
            
            // Show notification
            showNotification('success', 'Reset Link Sent!', 
                `We've sent a password reset link to ${email}. Please check your email and follow the instructions.`);
        } else {
            showError(result.error || 'Failed to send reset link. Please try again.');
        }
        
    } catch (error) {
        console.error('Password reset error:', error);
        showError('Network error. Please check your connection and try again.');
    } finally {
        hideLoading();
    }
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