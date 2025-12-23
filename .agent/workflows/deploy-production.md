---
description: Complete deployment guide for NAVKIS College Portal
---

# 🚀 Production Deployment Guide

## Stack Overview
- **Frontend**: Vercel
- **Backend**: Vercel Serverless Functions
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Clerk
- **Domain**: Custom domain (optional)

---

## Phase 1: Database Setup (Supabase)

### Step 1: Create Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Sign up / Login with GitHub
3. Click "New Project"
4. Fill in:
   - **Name**: `navkis-college-portal`
   - **Database Password**: (save this securely!)
   - **Region**: Choose closest to India (e.g., Mumbai/Singapore)
5. Wait for project to initialize (~2 minutes)

### Step 2: Get Database Credentials
1. Go to Project Settings → API
2. Copy and save:
   - `Project URL` (NEXT_PUBLIC_SUPABASE_URL)
   - `anon public` key (NEXT_PUBLIC_SUPABASE_ANON_KEY)
   - `service_role` key (SUPABASE_SERVICE_KEY) - keep secret!

### Step 3: Create Database Schema
1. Go to SQL Editor in Supabase dashboard
2. Run the schema creation script (we'll create this next)

---

## Phase 2: Authentication Setup (Clerk)

### Step 1: Create Clerk Application
1. Go to [clerk.dev](https://clerk.dev)
2. Sign up / Login
3. Click "Add Application"
4. Name: `NAVKIS College Portal`
5. Choose authentication methods:
   - ✅ Email/Password
   - ✅ Email verification
   - ✅ Google (optional)

### Step 2: Get Clerk Keys
1. Go to API Keys
2. Copy and save:
   - `Publishable Key` (NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY)
   - `Secret Key` (CLERK_SECRET_KEY)

### Step 3: Configure User Roles
1. Go to Users → Metadata
2. Add custom metadata fields:
   - `role`: (admin, hod, student)
   - `branch`: (AIML, CSE, etc.)
   - `semester`: (1-8)

---

## Phase 3: Project Migration to Next.js

### Step 1: Initialize Next.js Project
```bash
# Navigate to project directory
cd c:\project\navkis-college-portal-main

# Create Next.js app
npx create-next-app@latest navkis-nextjs --typescript --tailwind --app --no-src-dir

# Move into new directory
cd navkis-nextjs
```

### Step 2: Install Dependencies
```bash
npm install @supabase/supabase-js
npm install @clerk/nextjs
npm install @clerk/clerk-sdk-node
```

### Step 3: Setup Environment Variables
Create `.env.local` file:
```env
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxxxx
CLERK_SECRET_KEY=sk_test_xxxxx
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxxxx
SUPABASE_SERVICE_KEY=xxxxx
```

---

## Phase 4: Code Migration

### Files to Convert:
1. `admin-view.html` → `app/admin/page.tsx`
2. `hod-view.html` → `app/hod/page.tsx`
3. `student-view.html` → `app/student/page.tsx`
4. `login.html` → Use Clerk's built-in components

### API Routes to Create:
1. `app/api/students/route.ts` - Student CRUD
2. `app/api/marks/route.ts` - Marks management
3. `app/api/subjects/route.ts` - Subject credits
4. `app/api/reports/route.ts` - Generate reports

---

## Phase 5: Vercel Deployment

### Step 1: Prepare for Deployment
```bash
# Create .gitignore
echo "node_modules
.next
.env.local
.vercel" > .gitignore

# Initialize git
git init
git add .
git commit -m "Initial commit - NAVKIS College Portal"
```

### Step 2: Push to GitHub
```bash
# Create new repo on GitHub first, then:
git remote add origin https://github.com/YOUR_USERNAME/navkis-college-portal.git
git branch -M main
git push -u origin main
```

### Step 3: Deploy to Vercel
1. Go to [vercel.com](https://vercel.com)
2. Sign up / Login with GitHub
3. Click "Add New Project"
4. Import your GitHub repository
5. Configure:
   - **Framework Preset**: Next.js
   - **Root Directory**: `./navkis-nextjs`
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`

### Step 4: Add Environment Variables in Vercel
1. Go to Project Settings → Environment Variables
2. Add all variables from `.env.local`
3. Make sure to add them for all environments (Production, Preview, Development)

### Step 5: Deploy
1. Click "Deploy"
2. Wait for build to complete (~2-3 minutes)
3. Your site will be live at: `https://navkis-college-portal.vercel.app`

---

## Phase 6: Post-Deployment

### Step 1: Configure Clerk Redirect URLs
1. Go to Clerk Dashboard → Paths
2. Add your Vercel URL:
   - `https://navkis-college-portal.vercel.app`

### Step 2: Test All Features
- [ ] User registration
- [ ] User login
- [ ] Admin dashboard
- [ ] HOD dashboard
- [ ] Student dashboard
- [ ] Marks entry
- [ ] Marksheet generation
- [ ] Print functionality

### Step 3: Setup Custom Domain (Optional)
1. Purchase domain (e.g., from Namecheap, GoDaddy)
2. In Vercel: Settings → Domains
3. Add your domain
4. Update DNS records as instructed

---

## 🔒 Security Checklist

- [ ] All API routes protected with authentication
- [ ] Role-based access control implemented
- [ ] Environment variables properly secured
- [ ] Database RLS (Row Level Security) enabled in Supabase
- [ ] HTTPS enforced (automatic with Vercel)
- [ ] CORS properly configured
- [ ] Input validation on all forms
- [ ] SQL injection prevention (using Supabase client)

---

## 📊 Monitoring & Maintenance

### Vercel Analytics
1. Enable in Vercel Dashboard → Analytics
2. Monitor page views, performance, errors

### Supabase Monitoring
1. Database usage
2. API requests
3. Storage usage

### Clerk Monitoring
1. Active users
2. Authentication events
3. Failed login attempts

---

## 🆘 Troubleshooting

### Build Fails on Vercel
- Check build logs in Vercel dashboard
- Ensure all dependencies are in `package.json`
- Verify environment variables are set

### Database Connection Issues
- Verify Supabase URL and keys
- Check if IP is whitelisted (Supabase allows all by default)
- Test connection locally first

### Authentication Not Working
- Verify Clerk keys are correct
- Check redirect URLs match
- Ensure middleware is properly configured

---

## 📞 Support Resources

- **Vercel Docs**: https://vercel.com/docs
- **Supabase Docs**: https://supabase.com/docs
- **Clerk Docs**: https://clerk.com/docs
- **Next.js Docs**: https://nextjs.org/docs

---

## 🎯 Next Steps

Would you like me to:
1. Create the database schema SQL file?
2. Set up the Next.js project structure?
3. Convert your HTML files to React components?
4. Create the API routes?
5. Set up authentication middleware?

Let me know which step you'd like to tackle first!
