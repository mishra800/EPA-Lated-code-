// EPA SMTP Email Server - Backend Only
const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
const crypto = require('crypto');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 10000; // Render uses port 10000

// Middleware
app.use(cors({
    origin: [
        'https://evolvepa.in',
        'https://www.evolvepa.in',
        'https://your-netlify-site.netlify.app', // Replace with your actual Netlify URL
        'http://localhost:3000',
        'http://localhost:5000'
    ],
    credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

const fs = require('fs');
const path = require('path');

// NAS Storage Configuration
const NAS_DATA_PATH = process.env.NAS_PATH || 'Z:/'; 
const DATA_DIR = 'epa_data'; // Subdirectory for organized storage

// Data Store Helper Class
class DataStore {
    constructor(basePath) {
        this.basePath = basePath;
        this.initialized = false;
    }

    async init() {
        if (this.initialized) return true;
        
        try {
            // Check if NAS path exists
            if (!fs.existsSync(this.basePath)) {
                console.warn(`⚠️ NAS Drive not found at: ${this.basePath}`);
                console.warn('   Please map your NAS drive or update NAS_PATH in .env');
                return false;
            }

            // Create data subdirectory if needed
            const dataPath = path.join(this.basePath, DATA_DIR);
            if (!fs.existsSync(dataPath)) {
                fs.mkdirSync(dataPath, { recursive: true });
            }
            
            this.dataPath = dataPath;
            this.initialized = true;
            console.log(`✅ Storage initialized at: ${this.dataPath}`);
            return true;
        } catch (error) {
            console.error('❌ Storage initialization error:', error.message);
            return false;
        }
    }

    async save(collection, data) {
        if (!await this.init()) return { success: false, error: 'Storage not available' };

        try {
            const filePath = path.join(this.dataPath, `${collection}.json`);
            let existingData = [];

            // Read existing
            if (fs.existsSync(filePath)) {
                const fileContent = fs.readFileSync(filePath, 'utf8');
                try {
                    existingData = JSON.parse(fileContent);
                    if (!Array.isArray(existingData)) existingData = [existingData];
                } catch (e) {
                    // Start fresh if corrupt
                    existingData = [];
                }
            }

            // Append new data (handle single item or array)
            if (Array.isArray(data)) {
                // If it's a full sync/array, we might want to merge or replace. 
                // For safety in this context, let's merge by ID if present, or just append new ones.
                // Simpler for now: Replace if it's a bulk sync, Append if it's a record.
                // We'll trust the caller to handle duplicates for now or implement upsert.
                existingData = data; 
            } else {
                existingData.push({
                    ...data,
                    _savedAt: new Date().toISOString(),
                    _id: data.id || crypto.randomUUID()
                });
            }

            fs.writeFileSync(filePath, JSON.stringify(existingData, null, 2));
            return { success: true };
        } catch (error) {
            console.error(`Write error for ${collection}:`, error);
            return { success: false, error: error.message };
        }
    }

    async read(collection) {
        if (!await this.init()) return { success: false, error: 'Storage not available' };

        try {
            const filePath = path.join(this.dataPath, `${collection}.json`);
            if (!fs.existsSync(filePath)) {
                return { success: true, data: [] };
            }

            const fileContent = fs.readFileSync(filePath, 'utf8');
            return { success: true, data: JSON.parse(fileContent) };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
}

const store = new DataStore(NAS_DATA_PATH);

// Helper wrapper for backward compatibility
async function saveToNAS(filename, newData) {
    const collection = filename.replace('.json', '');
    const result = await store.save(collection, newData);
    return result.success;
}

// SMTP Configuration
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: false, // true for 465, false for other ports
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    },
    tls: {
        rejectUnauthorized: false
    }
});

// Verify SMTP connection
transporter.verify((error, success) => {
    if (error) {
        console.error('SMTP connection error:', error);
    } else {
        console.log('✅ SMTP server is ready to send emails');
    }
});

// In-memory storage for OTPs (in production, use Redis or database)
const otpStorage = new Map();

// Generate OTP
function generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

// Generate Client ID
function generateClientId() {
    const timestamp = Date.now().toString().slice(-4);
    const random = Math.floor(Math.random() * 100).toString().padStart(2, '0');
    return `EPA${timestamp}${random}`;
}

// Email Templates
const emailTemplates = {
    welcome: (userData, clientId) => ({
        subject: `Welcome to EPA - Your Client ID: ${clientId}`,
        html: `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Welcome to EPA</title>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                    .client-id { background: #e8f4fd; border: 2px solid #3b82f6; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0; }
                    .client-id h2 { color: #1e40af; margin: 0 0 10px 0; }
                    .client-id .id { font-size: 24px; font-weight: bold; color: #1e40af; letter-spacing: 2px; }
                    .info-box { background: white; border-left: 4px solid #10b981; padding: 15px; margin: 15px 0; }
                    .footer { text-align: center; margin-top: 30px; padding: 20px; color: #666; font-size: 14px; }
                    .btn { display: inline-block; background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>🎉 Welcome to EPA!</h1>
                        <p>Your account has been successfully created</p>
                    </div>
                    <div class="content">
                        <div class="client-id">
                            <h2>Your Client ID</h2>
                            <div class="id">${clientId}</div>
                            <p><strong>Please save this ID - you'll need it for future reference</strong></p>
                        </div>
                        
                        <h3>Hello ${userData.firstName}!</h3>
                        <p>Thank you for registering with EPA - Evolve Professional Alliance. Your account is now active and ready to use.</p>
                        
                        <div class="info-box">
                            <h4>📋 Account Details:</h4>
                            <ul>
                                <li><strong>Name:</strong> ${userData.firstName} ${userData.lastName || ''}</li>
                                <li><strong>Email:</strong> ${userData.email}</li>
                                <li><strong>Phone:</strong> ${userData.countryCode}${userData.phone}</li>
                                <li><strong>Service:</strong> ${userData.service}</li>
                                <li><strong>Registration Date:</strong> ${new Date().toLocaleDateString()}</li>
                            </ul>
                        </div>
                        
                        <div class="info-box">
                            <h4>🚀 Next Steps:</h4>
                            <ol>
                                <li>Log in to your dashboard using your email and password</li>
                                <li>Complete your profile information</li>
                                <li>Upload required documents</li>
                                <li>Schedule a consultation with our team</li>
                            </ol>
                        </div>
                        
                        <div style="text-align: center; margin: 30px 0;">
                            <a href="https://evolvepa.in/signin.html" class="btn">Access Your Dashboard</a>
                        </div>
                        
                        <div class="info-box">
                            <h4>📞 Need Help?</h4>
                            <p>Our support team is here to help you get started:</p>
                            <ul>
                                <li>Email: support@evolvepa.in</li>
                                <li>Phone: +1 (555) 123-4567</li>
                                <li>Live Chat: Available on our website</li>
                            </ul>
                        </div>
                    </div>
                    <div class="footer">
                        <p>© 2024 EPA - Evolve Professional Alliance. All rights reserved.</p>
                        <p>This email was sent to ${userData.email}. If you didn't create this account, please contact us immediately.</p>
                    </div>
                </div>
            </body>
            </html>
        `
    }),
    
    otp: (otp, purpose, email) => ({
        subject: `Your EPA Verification Code: ${otp}`,
        html: `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>EPA Verification Code</title>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                    .otp-box { background: white; border: 3px solid #3b82f6; padding: 30px; border-radius: 12px; text-align: center; margin: 20px 0; }
                    .otp-code { font-size: 36px; font-weight: bold; color: #1e40af; letter-spacing: 8px; margin: 15px 0; font-family: 'Courier New', monospace; }
                    .warning { background: #fef3c7; border: 1px solid #f59e0b; padding: 15px; border-radius: 8px; margin: 15px 0; }
                    .footer { text-align: center; margin-top: 30px; padding: 20px; color: #666; font-size: 14px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>🔐 Verification Code</h1>
                        <p>Secure access to your EPA account</p>
                    </div>
                    <div class="content">
                        <h3>Your verification code for ${purpose}</h3>
                        <p>Use the following 6-digit code to complete your ${purpose}:</p>
                        
                        <div class="otp-box">
                            <div class="otp-code">${otp}</div>
                            <p><strong>This code expires in 10 minutes</strong></p>
                        </div>
                        
                        <div class="warning">
                            <h4>⚠️ Security Notice:</h4>
                            <ul>
                                <li>Never share this code with anyone</li>
                                <li>EPA will never ask for this code via phone or email</li>
                                <li>If you didn't request this code, please contact us immediately</li>
                                <li>This code is only valid for 10 minutes</li>
                            </ul>
                        </div>
                        
                        <p>If you're having trouble, you can request a new code or contact our support team.</p>
                    </div>
                    <div class="footer">
                        <p>© 2024 EPA - Evolve Professional Alliance. All rights reserved.</p>
                        <p>This email was sent to ${email} for security verification.</p>
                    </div>
                </div>
            </body>
            </html>
        `
    }),
    
    passwordReset: (resetToken, email) => ({
        subject: 'EPA - Password Reset Request',
        html: `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Password Reset - EPA</title>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                    .btn { display: inline-block; background: #3b82f6; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; margin: 20px 0; font-weight: bold; }
                    .warning { background: #fef3c7; border: 1px solid #f59e0b; padding: 15px; border-radius: 8px; margin: 15px 0; }
                    .footer { text-align: center; margin-top: 30px; padding: 20px; color: #666; font-size: 14px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>🔑 Password Reset</h1>
                        <p>Reset your EPA account password</p>
                    </div>
                    <div class="content">
                        <h3>Password Reset Request</h3>
                        <p>We received a request to reset the password for your EPA account associated with ${email}.</p>
                        
                        <div style="text-align: center;">
                            <a href="https://evolvepa.in/reset-password.html?token=${resetToken}" class="btn">Reset Your Password</a>
                        </div>
                        
                        <p>This link will expire in 1 hour for security reasons.</p>
                        
                        <div class="warning">
                            <h4>⚠️ Security Notice:</h4>
                            <ul>
                                <li>If you didn't request this password reset, please ignore this email</li>
                                <li>Your password will remain unchanged until you create a new one</li>
                                <li>For security, this link expires in 1 hour</li>
                                <li>If you need help, contact our support team</li>
                            </ul>
                        </div>
                        
                        <p>If the button doesn't work, copy and paste this link into your browser:</p>
                        <p style="word-break: break-all; background: #e5e7eb; padding: 10px; border-radius: 4px;">
                            https://evolvepa.in/reset-password.html?token=${resetToken}
                        </p>
                    </div>
                    <div class="footer">
                        <p>© 2024 EPA - Evolve Professional Alliance. All rights reserved.</p>
                        <p>This email was sent to ${email} for password reset verification.</p>
                    </div>
                </div>
            </body>
            </html>
        `
    })
};

// API Routes

// Send welcome email after registration
app.post('/api/send-welcome-email', async (req, res) => {
    try {
        const { userData } = req.body;
        
        if (!userData || !userData.email) {
            return res.status(400).json({
                success: false,
                error: 'User data and email are required'
            });
        }
        
        // Generate client ID
        const clientId = generateClientId();

        // 1. Save raw registration event (log)
        await store.save('registrations', { 
            userData, 
            clientId,
            timestamp: new Date().toISOString(),
            type: 'NEW_REGISTRATION' 
        });

        // 2. Create and Save Full Client Record to 'clients' DB
        // This ensures the Admin Portal sees the new user immediately
        const newClient = {
            clientId: clientId,
            firstName: userData.firstName,
            lastName: userData.lastName || '',
            fullName: `${userData.firstName} ${userData.lastName || ''}`.trim(),
            email: userData.email,
            phone: userData.countryCode ? `${userData.countryCode}${userData.phone}` : userData.phone,
            service: userData.service,
            registrationDate: new Date().toISOString(),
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

        await store.save('clients', newClient);
        
        // Get email template
        const emailContent = emailTemplates.welcome(userData, clientId);
        
        // Send email
        const mailOptions = {
            from: `"${process.env.FROM_NAME}" <${process.env.FROM_EMAIL}>`,
            to: userData.email,
            subject: emailContent.subject,
            html: emailContent.html
        };
        
        await transporter.sendMail(mailOptions);
        
        console.log(`✅ Welcome email sent to ${userData.email} with Client ID: ${clientId}`);
        
        res.json({
            success: true,
            message: 'Welcome email sent and account created on NAS',
            clientId: clientId
        });
        
    } catch (error) {
        console.error('Welcome email/storage error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to process registration'
        });
    }
});

// Send OTP for login/verification
app.post('/api/send-otp', async (req, res) => {
    try {
        const { email, purpose = 'login' } = req.body;
        
        if (!email) {
            return res.status(400).json({
                success: false,
                error: 'Email is required'
            });
        }
        
        // Generate OTP
        const otp = generateOTP();
        
        // Store OTP with expiration (10 minutes)
        const otpData = {
            otp: otp,
            email: email,
            purpose: purpose,
            createdAt: Date.now(),
            expiresAt: Date.now() + (10 * 60 * 1000) // 10 minutes
        };
        
        otpStorage.set(email, otpData);
        
        // Get email template
        const emailContent = emailTemplates.otp(otp, purpose, email);
        
        // Send email
        const mailOptions = {
            from: `"${process.env.FROM_NAME}" <${process.env.FROM_EMAIL}>`,
            to: email,
            subject: emailContent.subject,
            html: emailContent.html
        };
        
        await transporter.sendMail(mailOptions);
        
        console.log(`✅ OTP sent to ${email} for ${purpose}: ${otp}`);
        
        res.json({
            success: true,
            message: 'OTP sent successfully',
            expiresIn: 600 // 10 minutes in seconds
        });
        
    } catch (error) {
        console.error('OTP send error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to send OTP'
        });
    }
});

// Verify OTP
app.post('/api/verify-otp', async (req, res) => {
    try {
        const { email, otp } = req.body;
        
        if (!email || !otp) {
            return res.status(400).json({
                success: false,
                error: 'Email and OTP are required'
            });
        }
        
        // Get stored OTP data
        const storedOtpData = otpStorage.get(email);
        
        if (!storedOtpData) {
            return res.status(400).json({
                success: false,
                error: 'No OTP found for this email. Please request a new one.'
            });
        }
        
        // Check if OTP is expired
        if (Date.now() > storedOtpData.expiresAt) {
            otpStorage.delete(email);
            return res.status(400).json({
                success: false,
                error: 'OTP has expired. Please request a new one.'
            });
        }
        
        // Verify OTP
        if (storedOtpData.otp !== otp) {
            return res.status(400).json({
                success: false,
                error: 'Invalid OTP. Please check the code and try again.'
            });
        }
        
        // OTP is valid, remove it from storage
        otpStorage.delete(email);
        
        console.log(`✅ OTP verified successfully for ${email}`);
        
        res.json({
            success: true,
            message: 'OTP verified successfully'
        });
        
    } catch (error) {
        console.error('OTP verification error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to verify OTP'
        });
    }
});

// Send password reset email
app.post('/api/send-password-reset', async (req, res) => {
    try {
        const { email } = req.body;
        
        if (!email) {
            return res.status(400).json({
                success: false,
                error: 'Email is required'
            });
        }
        
        // Generate reset token
        const resetToken = crypto.randomBytes(32).toString('hex');
        
        // Store reset token with expiration (1 hour)
        const resetData = {
            token: resetToken,
            email: email,
            createdAt: Date.now(),
            expiresAt: Date.now() + (60 * 60 * 1000) // 1 hour
        };
        
        otpStorage.set(`reset_${email}`, resetData);
        
        // Get email template
        const emailContent = emailTemplates.passwordReset(resetToken, email);
        
        // Send email
        const mailOptions = {
            from: `"${process.env.FROM_NAME}" <${process.env.FROM_EMAIL}>`,
            to: email,
            subject: emailContent.subject,
            html: emailContent.html
        };
        
        await transporter.sendMail(mailOptions);
        
        console.log(`✅ Password reset email sent to ${email}`);
        
        res.json({
            success: true,
            message: 'Password reset email sent successfully'
        });
        
    } catch (error) {
        console.error('Password reset email error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to send password reset email'
        });
    }
});

// Verify password reset token
app.post('/api/verify-reset-token', async (req, res) => {
    try {
        const { token } = req.body;
        
        if (!token) {
            return res.status(400).json({
                success: false,
                error: 'Reset token is required'
            });
        }
        
        // Find reset data by token
        let resetData = null;
        let email = null;
        
        for (const [key, data] of otpStorage.entries()) {
            if (key.startsWith('reset_') && data.token === token) {
                resetData = data;
                email = data.email;
                break;
            }
        }
        
        if (!resetData) {
            return res.status(400).json({
                success: false,
                error: 'Invalid or expired reset token'
            });
        }
        
        // Check if token is expired
        if (Date.now() > resetData.expiresAt) {
            otpStorage.delete(`reset_${email}`);
            return res.status(400).json({
                success: false,
                error: 'Reset token has expired. Please request a new password reset.'
            });
        }
        
        res.json({
            success: true,
            email: email,
            message: 'Reset token is valid'
        });
        
    } catch (error) {
        console.error('Reset token verification error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to verify reset token'
        });
    }
});

// Generate client ID endpoint
// Original Client ID generation endpoint
app.post('/api/generate-client-id', async (req, res) => {
    try {
        const clientId = generateClientId();
        res.json({ success: true, clientId: clientId });
    } catch (error) {
        console.error('Client ID generation error:', error);
        res.status(500).json({ success: false, error: 'Failed to generate client ID' });
    }
});

// --- NAS Data Storage Endpoints ---

// Save/Sync Data Collection
app.post('/api/storage/:collection', async (req, res) => {
    const { collection } = req.params;
    const { data } = req.body;
    
    if (!data) {
        return res.status(400).json({ success: false, error: 'No data provided' });
    }

    console.log(`💾 Saving to NAS collection: ${collection}`);
    const result = await store.save(collection, data);
    
    if (result.success) {
        res.json({ success: true, message: 'Data saved to NAS' });
    } else {
        res.status(500).json({ success: false, error: result.error });
    }
});

// Read Data Collection
app.get('/api/storage/:collection', async (req, res) => {
    const { collection } = req.params;
    
    console.log(`📂 Reading from NAS collection: ${collection}`);
    const result = await store.read(collection);
    
    if (result.success) {
        res.json({ success: true, data: result.data });
    } else {
        res.status(500).json({ success: false, error: result.error });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        smtp: {
            host: process.env.SMTP_HOST,
            port: process.env.SMTP_PORT,
            user: process.env.SMTP_USER ? '***configured***' : 'not configured'
        }
    });
});

// Root endpoint for health check
app.get('/', (req, res) => {
    res.json({
        message: 'EPA SMTP Backend Server',
        status: 'Running',
        version: '1.0.0',
        endpoints: [
            'GET /api/health',
            'POST /api/send-welcome-email',
            'POST /api/send-otp',
            'POST /api/verify-otp',
            'POST /api/send-password-reset',
            'POST /api/verify-reset-token',
            'POST /api/generate-client-id'
        ]
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 EPA SMTP Server running on port ${PORT}`);
    console.log(`📧 SMTP configured for: ${process.env.SMTP_USER}`);
    console.log(`🌐 Server URL: http://localhost:${PORT}`);
});

module.exports = app;