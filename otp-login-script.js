// OTP Login Script - Enhanced Version with Better UX

let currentEmail = '';
let resendTimer = 0;
let timerInterval = null;

document.addEventListener('DOMContentLoaded', function() {
    initializeOTPLogin();
});

function initializeOTPLogin() {
    const emailForm = document.getElementById('emailForm');
    const otpForm = document.getElementById('otpForm');
    const otpSection = document.getElementById('otpSection');
    const emailSection = document.getElementById('emailSection');
    const resendOtpBtn = document.getElementById('resendOtp');
    const backToEmailBtn = document.getElementById('backToEmail');
    const timerElement = document.getElementById('timer');
    const otpInput = document.getElementById('otp');
    const emailInput = document.getElementById('email');
    
    // Email form submission
    if (emailForm) {
        emailForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const email = emailInput.value.trim();
            
            if (!validateEmail(email)) {
                showError('emailError', 'Please enter a valid email address');
                return;
            }
            
            hideError('emailError');
            currentEmail = email;
            await sendOTP(email, 'login');
        });
    }
    
    // OTP form submission
    if (otpForm) {
        otpForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const otp = otpInput.value.trim();
            
            if (!validateOTP(otp)) {
                showError('otpError', 'Please enter a valid 6-digit OTP');
                return;
            }
            
            hideError('otpError');
            await verifyOTP(currentEmail, otp);
        });
    }
    
    // OTP input formatting and validation
    if (otpInput) {
        otpInput.addEventListener('input', function(e) {
            // Only allow numbers
            let value = this.value.replace(/\D/g, '');
            this.value = value;
            
            // Auto-submit when 6 digits are entered
            if (value.length === 6) {
                setTimeout(() => {
                    if (validateOTP(value)) {
                        otpForm.dispatchEvent(new Event('submit'));
                    }
                }, 300);
            }
        });
        
        otpInput.addEventListener('paste', function(e) {
            e.preventDefault();
            const paste = (e.clipboardData || window.clipboardData).getData('text');
            const numericPaste = paste.replace(/\D/g, '').slice(0, 6);
            this.value = numericPaste;
            
            if (numericPaste.length === 6) {
                setTimeout(() => {
                    if (validateOTP(numericPaste)) {
                        otpForm.dispatchEvent(new Event('submit'));
                    }
                }, 300);
            }
        });
        
        // Add focus and blur effects
        otpInput.addEventListener('focus', function() {
            this.parentElement.classList.add('focused');
        });
        
        otpInput.addEventListener('blur', function() {
            this.parentElement.classList.remove('focused');
        });
    }
    
    // Resend OTP button
    if (resendOtpBtn) {
        resendOtpBtn.addEventListener('click', async function() {
            if (resendTimer > 0) return;
            
            await sendOTP(currentEmail, 'login', true);
        });
    }
    
    // Back to email button
    if (backToEmailBtn) {
        backToEmailBtn.addEventListener('click', function() {
            showEmailSection();
            clearOTPInput();
            clearTimer();
        });
    }
    
    // Email input validation on blur
    if (emailInput) {
        emailInput.addEventListener('blur', function() {
            const email = this.value.trim();
            if (email && !validateEmail(email)) {
                showError('emailError', 'Please enter a valid email address');
            } else {
                hideError('emailError');
            }
        });
        
        emailInput.addEventListener('input', function() {
            hideError('emailError');
        });
    }
}

function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function validateOTP(otp) {
    return otp && otp.length === 6 && /^\d{6}$/.test(otp);
}

function showError(errorId, message) {
    const errorElement = document.getElementById(errorId);
    const errorTextElement = document.getElementById(errorId.replace('Error', 'ErrorText'));
    
    if (errorElement && errorTextElement) {
        errorTextElement.textContent = message;
        errorElement.classList.add('show');
    }
}

function hideError(errorId) {
    const errorElement = document.getElementById(errorId);
    if (errorElement) {
        errorElement.classList.remove('show');
    }
}

function showLoading(buttonElement) {
    const btnText = buttonElement.querySelector('.btn-text');
    const loadingSpinner = buttonElement.querySelector('.loading-spinner');
    
    if (btnText && loadingSpinner) {
        btnText.style.display = 'none';
        loadingSpinner.classList.add('show');
    }
    
    buttonElement.disabled = true;
}

function hideLoading(buttonElement) {
    const btnText = buttonElement.querySelector('.btn-text');
    const loadingSpinner = buttonElement.querySelector('.loading-spinner');
    
    if (btnText && loadingSpinner) {
        btnText.style.display = 'inline';
        loadingSpinner.classList.remove('show');
    }
    
    buttonElement.disabled = false;
}

function showEmailSection() {
    document.getElementById('emailSection').style.display = 'block';
    document.getElementById('otpSection').classList.remove('active');
    document.getElementById('successMessage').classList.remove('show');
}

function showOTPSection() {
    document.getElementById('emailSection').style.display = 'none';
    document.getElementById('otpSection').classList.add('active');
    document.getElementById('displayEmail').textContent = currentEmail;
    
    // Focus on OTP input after animation
    setTimeout(() => {
        document.getElementById('otp').focus();
    }, 300);
}

function showSuccessMessage() {
    document.getElementById('emailSection').style.display = 'none';
    document.getElementById('otpSection').classList.remove('active');
    document.getElementById('successMessage').classList.add('show');
}

function clearOTPInput() {
    const otpInput = document.getElementById('otp');
    if (otpInput) {
        otpInput.value = '';
    }
}

async function sendOTP(email, purpose = 'login', isResend = false) {
    const submitBtn = isResend ? 
        document.getElementById('resendOtp') : 
        document.querySelector('#emailForm button[type="submit"]');
    
    showLoading(submitBtn);
    
    try {
        console.log('📧 Sending OTP to:', email, 'for purpose:', purpose);
        
        // Call the email service to send OTP
        const response = await window.epaEmailService.sendOTP(email, purpose);
        
        console.log('📧 OTP send response:', response);
        
        if (response.success) {
            let message = '';
            let title = '';
            
            if (response.emailSent) {
                title = '✅ OTP Sent Successfully!';
                message = `We've sent a 6-digit verification code to ${email}. Please check your email and enter the code below. The OTP will expire in 10 minutes.`;
            } else if (response.simulationMode) {
                title = '⚠️ OTP Generated (Simulation Mode)';
                message = `Email simulation mode is active. Your OTP code is: ${response.testOTP}\n\n`;
                message += `Why simulation mode? ${response.simulationReason}\n\n`;
                message += `For testing: Use the OTP code shown above\n`;
                message += `For real emails: Configure EmailJS (see EMAILJS_SETUP_GUIDE.md)`;
                
                // Also log to console for easy access
                console.log('🔧 SIMULATION MODE - OTP CODE:', response.testOTP);
                console.log('📧 Email would be sent to:', email);
            } else {
                title = '✅ OTP Generated';
                message = `OTP has been generated for ${email}. Please check your email and enter the code below. The OTP will expire in 10 minutes.`;
            }
            
            showNotification('success', title, message);
            
            if (!isResend) {
                showOTPSection();
            }
            
            // Start resend timer
            startResendTimer();
            
        } else {
            console.log('❌ OTP send failed:', response.error);
            showError(isResend ? 'otpError' : 'emailError', response.error || 'Failed to send OTP. Please try again.');
        }
        
    } catch (error) {
        console.error('❌ OTP send error:', error);
        showError(isResend ? 'otpError' : 'emailError', 'Network error. Please check your connection and try again.');
    } finally {
        hideLoading(submitBtn);
    }
}

async function verifyOTP(email, otp) {
    const submitBtn = document.querySelector('#otpForm button[type="submit"]');
    
    showLoading(submitBtn);
    
    try {
        console.log('🔍 Verifying OTP:', { email, otp });
        
        // Call the email service directly to verify OTP
        const response = await window.epaEmailService.verifyOTP(email, otp);
        
        console.log('📧 OTP verification response:', response);
        
        if (response.success) {
            console.log('✅ OTP verified successfully');
            
            // Load Simple Auth for user authentication
            if (!window.simpleAuth) {
                await loadSimpleAuth();
            }
            
            // Check if user exists, if not create a temporary session
            let user = window.simpleAuth.getUserByEmail(email);
            
            if (!user) {
                console.log('👤 User not found, creating temporary session for OTP login');
                
                // Create a temporary user session for OTP login
                user = {
                    email: email,
                    firstName: email.split('@')[0], // Use email prefix as name
                    lastName: '',
                    clientId: 'TEMP-' + Date.now(),
                    isOTPLogin: true,
                    loginMethod: 'OTP'
                };
            }
            
            // Set as current user
            window.simpleAuth.saveCurrentUser(user);
            
            // Set login status
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('userEmail', user.email);
            localStorage.setItem('firstName', user.firstName);
            localStorage.setItem('lastName', user.lastName || '');
            localStorage.setItem('currentClientId', user.clientId);
            
            showSuccessMessage();
            clearTimer();
            
            // Redirect to dashboard
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 2000);
            
        } else {
            console.log('❌ OTP verification failed:', response.error);
            showError('otpError', response.error || 'Invalid OTP. Please check the code and try again.');
            clearOTPInput();
            document.getElementById('otp').focus();
        }
        
    } catch (error) {
        console.error('❌ OTP verification error:', error);
        showError('otpError', 'Network error. Please check your connection and try again.');
    } finally {
        hideLoading(submitBtn);
    }
}

function startResendTimer() {
    resendTimer = 60; // 60 seconds
    const resendBtn = document.getElementById('resendOtp');
    const timerElement = document.getElementById('timer');
    
    resendBtn.disabled = true;
    
    timerInterval = setInterval(() => {
        resendTimer--;
        timerElement.textContent = `Resend available in ${resendTimer} seconds`;
        
        if (resendTimer <= 0) {
            clearTimer();
        }
    }, 1000);
}

function clearTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    
    resendTimer = 0;
    const resendBtn = document.getElementById('resendOtp');
    const timerElement = document.getElementById('timer');
    
    if (resendBtn) resendBtn.disabled = false;
    if (timerElement) timerElement.textContent = '';
}

function showNotification(type, title, message) {
    // Create a simple notification - you can enhance this with a proper notification system
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <h4>${title}</h4>
            <p>${message}</p>
        </div>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : '#ef4444'};
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10000;
        max-width: 400px;
        animation: slideInRight 0.3s ease-out;
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 5 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-in';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 5000);
}

// Simulate API calls - Replace these with actual API endpoints
async function simulateOTPSend(email, purpose) {
    try {
        const result = await window.epaEmailService.sendOTP(email, purpose);
        return result;
    } catch (error) {
        console.error('OTP send error:', error);
        return { success: false, error: 'Network error. Please check your connection.' };
    }
}

async function simulateOTPVerify(email, otp) {
    try {
        const result = await window.epaEmailService.verifyOTP(email, otp);
        
        if (result.success) {
            // If OTP is verified, we need to authenticate the user
            // Load Simple Auth for user authentication
            if (!window.simpleAuth) {
                await loadSimpleAuth();
            }
            
            // Find user by email and log them in
            const user = window.simpleAuth.getUserByEmail(email);
            if (user) {
                // Set as current user without password verification
                window.simpleAuth.saveCurrentUser(user);
                window.simpleAuth.syncToLocalStorage(user);
                return { success: true, user: user };
            } else {
                return { success: false, error: 'User account not found. Please register first.' };
            }
        }
        
        return result;
    } catch (error) {
        console.error('OTP verification error:', error);
        return { success: false, error: 'Network error. Please check your connection.' };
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

// Add CSS animations for notifications
const style = document.createElement('style');
style.textContent = `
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
    
    .notification h4 {
        margin: 0 0 8px 0;
        font-size: 16px;
        font-weight: 600;
    }
    
    .notification p {
        margin: 0;
        font-size: 14px;
        line-height: 1.4;
        opacity: 0.95;
    }
`;
document.head.appendChild(style);