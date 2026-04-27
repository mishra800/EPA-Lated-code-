# 🚀 EPA Backend - GoDaddy Web Hosting Deployment

## 📋 Files for GoDaddy Hosting

### ✅ Essential Files to Upload:
- `server.js` - Main SMTP server
- `package.json` - Dependencies
- `email-service.js` - Email service functions
- `.env.example` - Environment variables template
- `README.md` - Documentation

### ✅ Configuration Files:
- `.gitignore` - Git ignore rules
- `GODADDY-DEPLOYMENT.md` - This deployment guide

## 🌐 GoDaddy Deployment Steps

### Step 1: Prepare Your Files
1. **Create a ZIP file** with these essential files:
   - `server.js`
   - `package.json`
   - `email-service.js`
   - `.env` (create from .env.example with your SMTP credentials)

### Step 2: GoDaddy cPanel Setup
1. **Log into your GoDaddy hosting account**
2. **Open cPanel**
3. **Go to File Manager**
4. **Navigate to public_html** (or your domain folder)
5. **Upload and extract your ZIP file**

### Step 3: Install Node.js Dependencies
**In cPanel Terminal or SSH:**
```bash
cd public_html
npm install
```

### Step 4: Create .env File
Create `.env` file with your SMTP credentials:
```
NODE_ENV=production
PORT=3000

# SMTP Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-gmail-app-password
FROM_NAME=EPA - Evolve Professional Alliance
FROM_EMAIL=your-email@gmail.com

# Frontend URLs
FRONTEND_URL=https://evolvepa.in
```

### Step 5: Start Your Application
**In cPanel Terminal:**
```bash
node server.js
```

Or set up **PM2** for production:
```bash
npm install -g pm2
pm2 start server.js --name "epa-backend"
pm2 startup
pm2 save
```

## 📧 Gmail SMTP Setup

### Get Gmail App Password:
1. **Enable 2-Factor Authentication** on Google Account
2. **Go to:** Google Account → Security → 2-Step Verification
3. **Click:** App passwords
4. **Select:** Mail → Other (EPA SMTP Server)
5. **Copy the 16-character password**
6. **Use as SMTP_PASS** in your .env file

## 🔧 GoDaddy-Specific Configuration

### Node.js Version:
- **Check GoDaddy Node.js version:** `node --version`
- **Update if needed** through cPanel

### Port Configuration:
- **GoDaddy typically uses port 3000** for Node.js apps
- **Your server.js is already configured** for this

### Domain Setup:
- **Your backend will be available at:** `https://yourdomain.com`
- **API endpoints:** `https://yourdomain.com/api/health`

## 🌐 Update Frontend

**In your Netlify frontend, update API calls:**
```javascript
// Replace Railway URL with your GoDaddy domain
const API_BASE_URL = 'https://yourdomain.com';

// Example API call
fetch(`${API_BASE_URL}/api/send-welcome-email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userData })
});
```

## ✅ Test Your Deployment

### Health Check:
```
GET https://yourdomain.com/api/health
```

**Expected Response:**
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

### Test Email Sending:
```
POST https://yourdomain.com/api/send-welcome-email
Content-Type: application/json

{
  "userData": {
    "firstName": "Test",
    "lastName": "User",
    "email": "test@example.com",
    "phone": "1234567890",
    "countryCode": "+1",
    "service": "Test Service"
  }
}
```

## 🆘 Troubleshooting

### Common Issues:

**1. Node.js Not Available**
- **Check if GoDaddy supports Node.js** on your plan
- **Upgrade to a plan with Node.js support** if needed

**2. Port Issues**
- **Use port 3000** (default in server.js)
- **Check GoDaddy documentation** for allowed ports

**3. SMTP Errors**
- **Verify Gmail App Password** is correct
- **Check firewall settings** in cPanel
- **Test SMTP credentials** separately

**4. File Permissions**
- **Set correct permissions:** `chmod 755 server.js`
- **Ensure .env file is readable:** `chmod 644 .env`

## 📞 Support

**GoDaddy Support:**
- **cPanel documentation**
- **Node.js hosting guides**
- **Contact GoDaddy support** for hosting-specific issues

**EPA Backend Support:**
- **Check server logs** in cPanel
- **Verify environment variables**
- **Test API endpoints** individually

---

**Your EPA SMTP backend is ready for GoDaddy hosting!** 🎉

Upload the essential files, configure your environment variables, and start sending professional emails!