# 🚀 EPA Backend - Quick Start Guide

## Repository: https://github.com/mishra800/kpa-backend.git

## 🌐 Deploy to GoDaddy Web Hosting

### Essential Files for GoDaddy:
- `server.js` - Main SMTP server
- `package.json` - Dependencies
- `email-service.js` - Email service functions
- `.env` - Environment variables (create from .env.example)

### Quick Setup Steps:

1. **Upload Files to GoDaddy**
   - Create ZIP with essential files
   - Upload to cPanel File Manager
   - Extract to public_html

2. **Install Dependencies**
   ```bash
   cd public_html
   npm install
   ```

3. **Create .env File**
   ```
   NODE_ENV=production
   PORT=3000
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-gmail-app-password
   FROM_NAME=EPA - Evolve Professional Alliance
   FROM_EMAIL=your-email@gmail.com
   ```

4. **Start Server**
   ```bash
   node server.js
   ```

## 📧 Gmail App Password Setup

1. **Enable 2-Factor Authentication** on your Google Account
2. **Go to:** Google Account → Security → 2-Step Verification
3. **Click:** App passwords
4. **Select:** Mail → Other (custom name)
5. **Enter:** "EPA SMTP Server"
6. **Copy** the 16-character password
7. **Use as:** `SMTP_PASS` in .env file

## ✅ Verify Deployment

After deployment, test your backend:
```
GET https://yourdomain.com/api/health
```

Should return:
```json
{
  "status": "OK",
  "timestamp": "2024-01-08T...",
  "smtp": {
    "host": "smtp.gmail.com",
    "port": "587",
    "user": "***configured***"
  }
}
```

## 🔧 Update Frontend

In your Netlify frontend, update API calls to use your GoDaddy domain:

```javascript
const API_BASE_URL = 'https://yourdomain.com';

// Example API call
fetch(`${API_BASE_URL}/api/send-welcome-email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userData })
});
```

## 📡 Available API Endpoints

- `GET /` - Server info
- `GET /api/health` - Health check
- `POST /api/send-welcome-email` - Send welcome email
- `POST /api/send-otp` - Send OTP
- `POST /api/verify-otp` - Verify OTP
- `POST /api/send-password-reset` - Password reset
- `POST /api/verify-reset-token` - Verify reset token
- `POST /api/generate-client-id` - Generate Client ID

## 📋 Complete Instructions

See `GODADDY-DEPLOYMENT.md` for detailed deployment instructions.

---

**Your EPA backend will be live on GoDaddy hosting! 🎉**