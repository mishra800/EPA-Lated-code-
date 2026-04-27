// Client-Side Email Service for EPA Application
// This service handles email functionality using backend SMTP server

class EPAEmailService {
    constructor() {
        // Use your Render backend URL
        // Use localhost for NAS access, or update this to your deployed URL
        // NOTE: For NAS storage to work, the server must be running on the same network/machine as the mapped drive
        this.serverUrl = 'http://localhost:10000'; // Local backend
        this.apiEndpoints = {
            sendWelcome: '/api/send-welcome-email',
            sendOTP: '/api/send-otp',
            verifyOTP: '/api/verify-otp',
            sendPasswordReset: '/api/send-password-reset',
            verifyResetToken: '/api/verify-reset-token',
            generateClientId: '/api/generate-client-id',
            health: '/api/health'
        };
        
        // Initialize and check server connection
        this.initializeEmailService();
    }

    // Initialize Email Service
    async initializeEmailService() {
        try {
            const response = await fetch(`${this.serverUrl}${this.apiEndpoints.health}`);
            const health = await response.json();
            
            if (health.status === 'OK') {
                console.log('✅ EPA SMTP Email Service connected successfully');
                console.log('📧 SMTP Server:', health.smtp.host + ':' + health.smtp.port);
                console.log('👤 SMTP User:', health.smtp.user);
            } else {
                console.warn('⚠️ SMTP server health check failed');
            }
        } catch (error) {
            console.warn('⚠️ Could not connect to SMTP server:', error.message);
            console.warn('📝 Make sure to start the server with: node server.js');
        }
    }

    // Generate Client ID (fallback if server is not available)
    generateClientId() {
        const timestamp = Date.now().toString().slice(-4);
        const random = Math.floor(Math.random() * 100).toString().padStart(2, '0');
        return `EPA${timestamp}${random}`;
    }

    // Generate OTP (fallback if server is not available)
    generateOTP() {
        return Math.floor(100000 + Math.random() * 900000).toString();
    }

    // Send Welcome Email (Real Email via SMTP)
    async sendWelcomeEmail(userData) {
        try {
            console.log('📧 Sending welcome email via SMTP server...');
            
            const response = await fetch(`${this.serverUrl}${this.apiEndpoints.sendWelcome}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ userData })
            });

            const result = await response.json();

            if (result.success) {
                console.log('✅ Welcome email sent successfully via SMTP');
                
                return {
                    success: true,
                    clientId: result.clientId,
                    message: `Welcome email sent successfully to ${userData.email}`,
                    emailSent: true,
                    method: 'SMTP'
                };
            } else {
                console.error('❌ SMTP server error:', result.error);
                
                // Fallback to local client ID generation
                const clientId = this.generateClientId();
                
                return {
                    success: true,
                    clientId: clientId,
                    message: `Account created with Client ID: ${clientId}. Email server unavailable - please contact support.`,
                    emailSent: false,
                    error: result.error,
                    method: 'fallback'
                };
            }

        } catch (error) {
            console.error('❌ Welcome email network error:', error);
            
            // Fallback to local client ID generation
            const clientId = this.generateClientId();
            
            return {
                success: true,
                clientId: clientId,
                message: `Account created with Client ID: ${clientId}. Email server unavailable - please contact support.`,
                emailSent: false,
                error: 'Network error: ' + error.message,
                method: 'fallback'
            };
        }
    }

    // Send OTP Email (Real Email via SMTP)
    async sendOTP(email, purpose = 'login') {
        try {
            console.log(`📧 Sending OTP via SMTP server to ${email}...`);
            
            const response = await fetch(`${this.serverUrl}${this.apiEndpoints.sendOTP}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, purpose })
            });

            const result = await response.json();

            if (result.success) {
                console.log('✅ OTP sent successfully via SMTP');
                
                return {
                    success: true,
                    message: `OTP sent successfully to ${email}`,
                    expiresIn: result.expiresIn || 600,
                    emailSent: true,
                    method: 'SMTP'
                };
            } else {
                console.error('❌ SMTP server error:', result.error);
                
                return {
                    success: false,
                    error: result.error || 'Failed to send OTP via email server'
                };
            }

        } catch (error) {
            console.error('❌ OTP send network error:', error);
            
            return {
                success: false,
                error: 'Network error: Could not connect to email server. Please check your connection and try again.'
            };
        }
    }

    // Verify OTP
    async verifyOTP(email, otp) {
        try {
            console.log(`🔍 Verifying OTP for ${email}...`);
            
            const response = await fetch(`${this.serverUrl}${this.apiEndpoints.verifyOTP}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, otp })
            });

            const result = await response.json();

            if (result.success) {
                console.log('✅ OTP verified successfully');
                
                return {
                    success: true,
                    message: 'OTP verified successfully'
                };
            } else {
                console.log('❌ OTP verification failed:', result.error);
                
                return {
                    success: false,
                    error: result.error || 'OTP verification failed'
                };
            }

        } catch (error) {
            console.error('❌ OTP verification network error:', error);
            
            return {
                success: false,
                error: 'Network error: Could not verify OTP. Please check your connection and try again.'
            };
        }
    }

    // Send Password Reset Email (Real Email via SMTP)
    async sendPasswordReset(email) {
        try {
            console.log(`📧 Sending password reset email via SMTP to ${email}...`);
            
            const response = await fetch(`${this.serverUrl}${this.apiEndpoints.sendPasswordReset}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email })
            });

            const result = await response.json();

            if (result.success) {
                console.log('✅ Password reset email sent successfully via SMTP');
                
                return {
                    success: true,
                    message: `Password reset email sent successfully to ${email}`,
                    emailSent: true,
                    method: 'SMTP'
                };
            } else {
                console.error('❌ SMTP server error:', result.error);
                
                return {
                    success: false,
                    error: result.error || 'Failed to send password reset email'
                };
            }

        } catch (error) {
            console.error('❌ Password reset email network error:', error);
            
            return {
                success: false,
                error: 'Network error: Could not send password reset email. Please check your connection and try again.'
            };
        }
    }

    // Verify Reset Token
    async verifyResetToken(token) {
        try {
            console.log('🔍 Verifying password reset token...');
            
            const response = await fetch(`${this.serverUrl}${this.apiEndpoints.verifyResetToken}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ token })
            });

            const result = await response.json();

            if (result.success) {
                console.log('✅ Reset token verified successfully');
                
                return {
                    success: true,
                    email: result.email,
                    message: 'Reset token is valid'
                };
            } else {
                console.log('❌ Reset token verification failed:', result.error);
                
                return {
                    success: false,
                    error: result.error || 'Reset token verification failed'
                };
            }

        } catch (error) {
            console.error('❌ Reset token verification network error:', error);
            
            return {
                success: false,
                error: 'Network error: Could not verify reset token. Please check your connection and try again.'
            };
        }
    }

    // Store Client ID (for compatibility)
    storeClientId(email, clientId) {
        const clientData = {
            email: email,
            clientId: clientId,
            createdAt: new Date().toISOString(),
            method: 'SMTP'
        };
        localStorage.setItem(`client_${email}`, JSON.stringify(clientData));
    }

    // Check server status
    async checkServerStatus() {
        try {
            const response = await fetch(`${this.serverUrl}${this.apiEndpoints.health}`);
            const health = await response.json();
            
            return {
                online: health.status === 'OK',
                details: health
            };
        } catch (error) {
            return {
                online: false,
                error: error.message
            };
        }
    }

    // Show server status to user
    async showServerStatus() {
        const status = await this.checkServerStatus();
        
        if (status.online) {
            console.log('✅ SMTP Email Server Status: ONLINE');
            console.log('📧 Ready to send real emails via Gmail SMTP');
            return true;
        } else {
            console.warn('❌ SMTP Email Server Status: OFFLINE');
            console.warn('📝 To start the server, run: node server.js');
            console.warn('🔧 Make sure your .env file has the correct SMTP credentials');
            return false;
        }
    }
}

// Create global instance
window.epaEmailService = new EPAEmailService();

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = EPAEmailService;
}