---
description: Deploy NAVKIS College Portal (Current Stack - MongoDB + Express + HTML)
---

# 🚀 Quick Deployment Guide - Current Stack

## Stack Overview
- **Frontend**: HTML/CSS/JavaScript (Static files)
- **Backend**: Node.js + Express
- **Database**: MongoDB Atlas (Cloud)
- **Deployment**: Render.com (Free tier)

---

## Phase 1: Setup MongoDB Atlas (Cloud Database)

### Step 1: Create MongoDB Atlas Account
1. Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Click "Try Free" and sign up
3. Create a new cluster:
   - **Cluster Name**: `navkis-college-portal`
   - **Provider**: AWS
   - **Region**: Mumbai (ap-south-1) - closest to India
   - **Tier**: M0 Sandbox (FREE)
4. Click "Create Cluster" (takes 3-5 minutes)

### Step 2: Create Database User
1. Go to "Database Access" (left sidebar)
2. Click "Add New Database User"
3. Authentication Method: Password
   - **Username**: `navkis_admin`
   - **Password**: (generate strong password and SAVE IT!)
4. Database User Privileges: "Read and write to any database"
5. Click "Add User"

### Step 3: Whitelist IP Addresses
1. Go to "Network Access" (left sidebar)
2. Click "Add IP Address"
3. Click "Allow Access from Anywhere" (for deployment)
   - This adds `0.0.0.0/0`
4. Click "Confirm"

### Step 4: Get Connection String
1. Go to "Database" (left sidebar)
2. Click "Connect" on your cluster
3. Choose "Connect your application"
4. Copy the connection string:
   ```
   mongodb+srv://navkis_admin:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
5. Replace `<password>` with your actual password
6. Save this connection string securely!

---

## Phase 2: Prepare Your Project

### Step 1: Update Environment Variables
Create/update `config.env` file:
```env
PORT=3000
MONGODB_URI=mongodb+srv://navkis_admin:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/navkis_college?retryWrites=true&w=majority
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=production
```

### Step 2: Update server.js for Production
Make sure your `server.js` uses environment variables:
```javascript
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/navkis_college';
```

### Step 3: Add Production Scripts
Update `package.json`:
```json
{
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "test": "echo \"Error: no test specified\" && exit 1"
  }
}
```

### Step 4: Create .gitignore
```
node_modules/
.env
config.env
.DS_Store
*.log
```

---

## Phase 3: Deploy to Render.com

### Step 1: Push to GitHub
```bash
# Initialize git (if not already done)
git init

# Add all files
git add .

# Commit
git commit -m "Prepare for deployment"

# Create new repo on GitHub, then:
git remote add origin https://github.com/YOUR_USERNAME/navkis-college-portal.git
git branch -M main
git push -u origin main
```

### Step 2: Create Render Account
1. Go to [render.com](https://render.com)
2. Sign up with GitHub
3. Authorize Render to access your repositories

### Step 3: Deploy Backend (Web Service)
1. Click "New +" → "Web Service"
2. Connect your GitHub repository
3. Configure:
   - **Name**: `navkis-backend`
   - **Region**: Singapore (closest to India)
   - **Branch**: `main`
   - **Root Directory**: Leave empty
   - **Runtime**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: Free

4. Add Environment Variables:
   - Click "Advanced" → "Add Environment Variable"
   - Add each variable from your `config.env`:
     - `MONGODB_URI`: (your MongoDB Atlas connection string)
     - `JWT_SECRET`: (your secret key)
     - `NODE_ENV`: `production`
     - `PORT`: `3000`

5. Click "Create Web Service"
6. Wait for deployment (3-5 minutes)
7. Your backend will be live at: `https://navkis-backend.onrender.com`

### Step 4: Deploy Frontend (Static Site)
1. Click "New +" → "Static Site"
2. Connect same GitHub repository
3. Configure:
   - **Name**: `navkis-college-portal`
   - **Branch**: `main`
   - **Build Command**: Leave empty (no build needed for HTML)
   - **Publish Directory**: `.` (current directory)

4. Click "Create Static Site"
5. Your frontend will be live at: `https://navkis-college-portal.onrender.com`

### Step 5: Update Frontend API Calls
Update all API calls in your HTML files to point to your backend URL:

In each HTML file, find API calls like:
```javascript
fetch('/api/auth/login', ...)
```

Change to:
```javascript
fetch('https://navkis-backend.onrender.com/api/auth/login', ...)
```

Or better, create a config file:
```javascript
// config.js
const API_BASE_URL = 'https://navkis-backend.onrender.com';
```

Then use:
```javascript
fetch(`${API_BASE_URL}/api/auth/login`, ...)
```

---

## Phase 4: Alternative - Deploy Everything Together (Simpler)

### Option: Deploy as Single Service on Render
1. Click "New +" → "Web Service"
2. Connect your repository
3. Configure:
   - **Name**: `navkis-college-portal`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Environment Variables**: Add all from config.env

4. Update `server.js` to serve static files:
```javascript
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Serve static files (HTML, CSS, JS)
app.use(express.static(__dirname));

// Your existing API routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
// ... other routes

// Serve index.html for root
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

5. Deploy! Your entire app will be at: `https://navkis-college-portal.onrender.com`

---

## Phase 5: Testing

### Test Checklist:
- [ ] Visit your deployed URL
- [ ] Test student registration
- [ ] Test HOD registration
- [ ] Test admin registration
- [ ] Test login for each role
- [ ] Test dashboard access
- [ ] Test data entry (marks, subjects)
- [ ] Test marksheet generation
- [ ] Test print functionality

---

## 🎯 Quick Start Commands

```bash
# 1. Setup MongoDB Atlas (follow Phase 1 above)

# 2. Update config.env with MongoDB Atlas connection string

# 3. Test locally first
npm install
npm start

# 4. Push to GitHub
git add .
git commit -m "Ready for deployment"
git push origin main

# 5. Deploy on Render.com (follow Phase 3 or 4 above)
```

---

## 🆘 Troubleshooting

### "Cannot connect to MongoDB"
- Check your MongoDB Atlas connection string
- Verify username and password are correct
- Ensure IP whitelist includes `0.0.0.0/0`

### "Application Error" on Render
- Check Render logs (Dashboard → Logs)
- Verify all environment variables are set
- Check that `npm start` works locally

### "CORS Error"
Add CORS middleware in `server.js`:
```javascript
import cors from 'cors';
app.use(cors({
  origin: '*', // Or specify your frontend URL
  credentials: true
}));
```

---

## 💰 Cost Estimate

**FREE TIER:**
- MongoDB Atlas: M0 (512MB) - FREE
- Render.com: 750 hours/month - FREE
- **Total: $0/month** ✅

**Limitations:**
- Render free tier sleeps after 15 min of inactivity
- First request after sleep takes ~30 seconds to wake up
- 512MB database storage limit

**Upgrade Options (if needed):**
- Render Starter: $7/month (no sleep, better performance)
- MongoDB Atlas M10: $9/month (2GB storage, better performance)

---

## 🎉 You're Live!

Your app is now deployed and accessible worldwide! Share your URL:
- `https://navkis-college-portal.onrender.com`

Want a custom domain like `navkis-college.com`?
1. Buy domain from Namecheap/GoDaddy (~$10/year)
2. In Render: Settings → Custom Domains
3. Add your domain and update DNS records
