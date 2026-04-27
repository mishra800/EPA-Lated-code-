// Email Verification Script
document.addEventListener('DOMContentLoaded', function() {
    const urlParams = new URLSearchParams(window.location.search);
    const verificationToken = urlParams.get('token');
    const statusElement = document.getElementById('verificationStatus');
    
    // Check if token is present
    if (!verificationToken) {
        showError('Invalid or missing verification token.');
        return;
    }
    
    // Verify the email token
    verifyEmailToken(verificationToken);
});

async function verifyEmailToken(token) {
    try {
        // In a real implementation, you would call your verification API
        // For now, we'll simulate the verification process
        
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Simulate successful verification
        // In production, you would make an actual API call to verify the token
        const isValid = token && token.length > 10; // Simple validation
        
        if (isValid) {
            showSuccess('Email verified successfully!');
        } else {
            showError('Invalid verification token.');
        }
        
    } catch (error) {
        console.error('Email verification error:', error);
        showError('Verification failed. Please try again.');
    }
}

function showSuccess(message) {
    const statusElement = document.getElementById('verificationStatus');
    statusElement.innerHTML = `
        <div class="verification-icon success">
            <i class="fas fa-check-circle"></i>
        </div>
        <h2>Email Verified!</h2>
        <p>${message}</p>
        <p>Your email has been successfully verified. You can now access all features of your account.</p>
        <div style="margin-top: 30px;">
            <a href="signin.html" class="btn-signin" style="display: inline-block; padding: 12px 24px; background: #00d4ff; color: #1a1a1a; text-decoration: none; border-radius: 5px; font-weight: bold;">Sign In Now</a>
        </div>
    `;
}

function showError(message) {
    const statusElement = document.getElementById('verificationStatus');
    statusElement.innerHTML = `
        <div class="verification-icon error">
            <i class="fas fa-times-circle"></i>
        </div>
        <h2>Verification Failed</h2>
        <p>${message}</p>
        <p>The verification link may have expired or is invalid. Please request a new verification email.</p>
        <div style="margin-top: 30px;">
            <button onclick="requestNewVerification()" class="btn-signin" style="display: inline-block; padding: 12px 24px; background: #00d4ff; color: #1a1a1a; border: none; border-radius: 5px; font-weight: bold; cursor: pointer;">Request New Verification</button>
        </div>
    `;
}

async function requestNewVerification() {
    const email = prompt('Please enter your email address to receive a new verification link:');
    
    if (!email) {
        return;
    }
    
    if (!isValidEmail(email)) {
        alert('❌ Please enter a valid email address');
        return;
    }
    
    try {
        const response = await fetch('/api/send-verification-email', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email })
        });
        
        const result = await response.json();
        
        if (result.success) {
            alert(`✅ Verification Email Sent!\n\nWe've sent a new verification link to ${email}.\n\nPlease check your email and click the verification link.`);
        } else {
            alert(`❌ Failed to send verification email: ${result.error}`);
        }
        
    } catch (error) {
        console.error('Verification email error:', error);
        alert('❌ Failed to send verification email. Please try again.');
    }
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}