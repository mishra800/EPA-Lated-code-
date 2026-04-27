# 🛠️ Step-by-Step Setup Guide

## 1. Map Your NAS Drive
For the application to save data to your Synology NAS, you must map it to your computer as the **Z:** drive.

1.  Open **File Explorer** (Win+E).
2.  Right-click on **This PC** in the left sidebar and select **Map network drive...**
3.  **Drive**: Select **Z:** from the dropdown.
4.  **Folder**: Type the path to your NAS folder.
    *   Example: `\\SynologyNAS\EPA_Data`
    *   Or: `\\192.168.1.100\EPA_Data`
5.  Check "Reconnect at sign-in".
6.  Click **Finish**.

## 2. Configure Email (Optional)
If you want the system to send real emails (Welcome emails, OTPs), you need to update the password configurations.

1.  Open the file named `.env` in this folder.
2.  Find the line: `SMTP_PASS=your_app_password_here`
3.  Replace `your_app_password_here` with your real **Gmail App Password**.
    *   *Note: This is NOT your regular Gmail password. You must generate it in your Google Account settings > Security > 2-Step Verification > App passwords.*
4.  Save the file.

## 3. Run the Server
The server runs the backend system that connects your website to the NAS.

1.  Open a terminal in this folder.
2.  Type: `node server.js`
3.  Press **Enter**.
4.  You should see: `🚀 EPA SMTP Server running on port 10000`

---
**✅ Success!**
Once these steps are done, your website will automatically save all new client registrations and progress to your NAS drive.
