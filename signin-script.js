// Sign In Script - Pure localStorage Version (No Firebase)

// Dynamically load simple-auth.js when needed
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

document.addEventListener('DOMContentLoaded', function() {
    const signinForm = document.getElementById('signinForm');
    if (signinForm) {
        signinForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            // Get form data
            const email = this.email.value.trim();
            const password = this.password.value;
            
            // Validate
            if (!email || !password) {
                alert('❌ Please enter email and password');
                return;
            }
            
            // Show loading state
            const submitBtn = this.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Signing In...';
            submitBtn.disabled = true;
            
            try {
                // Check if admin login (no @ symbol) - handle admin login directly
                if (!email.includes('@')) {
                    // Admin credentials validation
                    const adminCredentials = [
                        { username: 'admin', password: 'admin123', name: 'Administrator' },
                        { username: 'jagadesh', password: 'jagadesh123', name: 'Jagadesh' },
                        { username: 'superadmin', password: 'super123', name: 'Super Admin' }
                    ];
                    
                    const adminUser = adminCredentials.find(
                        cred => cred.username.toLowerCase() === email.toLowerCase() && 
                               cred.password === password
                    );
                    
                    if (adminUser) {
                        // Store admin session
                        const sessionData = {
                            username: adminUser.username,
                            name: adminUser.name,
                            loginTime: new Date().toISOString()
                        };
                        
                        try {
                            sessionStorage.setItem('adminSession', JSON.stringify(sessionData));
                            alert(`✅ Welcome ${adminUser.name}!`);
                            window.location.href = 'admin-portal.html';
                            return;
                        } catch (error) {
                            alert('❌ Failed to store admin session. Please try again.');
                            return;
                        }
                    } else {
                        alert('❌ Invalid admin credentials');
                        return;
                    }
                }
                
                // Load Simple Auth for regular user login
                await loadSimpleAuth();
                
                // Check if Simple Auth is loaded
                if (!window.simpleAuth) {
                    alert('❌ Authentication system failed to load. Please refresh the page and try again.');
                    return;
                }
                
                // Regular user login with Simple Auth
                const result = await window.simpleAuth.signInUser(email, password);
                
                if (result.success) {
                    const clientData = result.clientData;
                    const firstName = clientData?.firstName || 'User';
                    const clientId = clientData?.clientId || 'N/A';
                    
                    alert(`✅ Welcome back, ${firstName}!\nClient ID: ${clientId}`);
                    
                    // Redirect to dashboard
                    setTimeout(() => {
                        window.location.replace('dashboard.html');
                    }, 500);
                } else {
                    // Handle authentication errors
                    let errorMessage = result.error;
                    if (errorMessage.includes('user-not-found') || errorMessage.includes('User not found')) {
                        errorMessage = 'No account found with this email. Please register first.';
                    } else if (errorMessage.includes('wrong-password') || errorMessage.includes('Invalid password')) {
                        errorMessage = 'Incorrect password. Please try again.';
                    } else if (errorMessage.includes('invalid-email')) {
                        errorMessage = 'Please enter a valid email address.';
                    }
                    
                    alert(`❌ Sign in failed: ${errorMessage}`);
                }
                
            } catch (error) {
                console.error('Sign in error:', error);
                alert('❌ Sign in failed. Please try again.');
            } finally {
                // Reset button state
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        });
    }
});