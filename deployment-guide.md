# 🚀 EPA Backend - GoDaddy Deployment Guide

## Files Ready for GoDaddy Hosting

### ✅ Essential Files to Upload:
- `server.js` - Main SMTP server
- `package.json` - Dependencies and scripts
- `email-service.js` - Email service functions
- `.env.example` - Environment variables template
- `README.md` - Documentation

### ✅ Configuration Files:
- `.gitignore` - Git ignore rules
- `GODADDY-DEPLOYMENT.md` - GoDaddy deployment guide

## 🌐 Quick GoDaddy Deployment

### 1. Upload Files to GoDaddy
1. **Create ZIP file** with essential files
2. **Log into GoDaddy cPanel**
3. **Go to File Manager**
4. **Upload to public_html**
5. **Extract files**

### 2. Install Dependencies
```bash
cd public_html
npm install
```

### 3. Create .env File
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

### 4. Start Server
```bash
node server.js
```

## 📧 Gmail Setup
1. Enable 2FA on Google Account
2. Generate App Password (Google Account → Security → App passwords)
3. Use 16-character password as SMTP_PASS

## 🔧 Update Frontend
```javascript
const API_BASE_URL = 'https://yourdomain.com';
```

## ✅ Test Deployment
```
GET https://yourdomain.com/api/health
```

See `GODADDY-DEPLOYMENT.md` for complete instructions.

---

**Your EPA backend is ready for GoDaddy hosting!** 🎉