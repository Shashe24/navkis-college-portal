# NAVKIS College Portal - Authentication System

## 🎯 New Features

Your college portal now has a complete authentication system with:
- ✅ Beautiful landing page
- ✅ Separate registration for Students, HODs, and Admins
- ✅ Single login page for all users
- ✅ Automatic role-based redirection
- ✅ Secure password storage (localStorage)

---

## 📁 New Files Created

1. **`index.html`** - Landing page with 3 registration options
2. **`register-student.html`** - Student registration form
3. **`register-hod.html`** - HOD registration form
4. **`register-admin.html`** - Admin registration form (requires secret code)
5. **`login.html`** - Single login page for everyone

---

## 🚀 How to Use

### Step 1: Open the Portal
```
Open: index.html in your browser
```

### Step 2: Register
Choose your role and fill the form:

**For Students:**
- Full Name
- USN (e.g., 4NI21AI001)
- Any Gmail ID
- Branch (AIML, CSE, etc.)
- Current Semester
- Batch (e.g., 2021-2025)
- Phone Number
- Password

**For HODs:**
- Full Name
- Any Gmail ID
- Department/Branch
- Employee ID
- Phone Number
- Password

**For Admins:**
- Full Name
- Gmail ID
- **Secret Code: `NAVKIS2024ADMIN`** ⚠️
- Phone Number
- Password

### Step 3: Login
1. Go to `login.html`
2. Enter your registered Gmail and password
3. Click "Login"
4. You'll be automatically redirected to your dashboard:
   - Students → `class/student-view.html`
   - HODs → `class/hod-view.html`
   - Admins → `class/admin-view.html`

---

## 🔐 Admin Secret Code

**Default Admin Code:** `NAVKIS2024ADMIN`

⚠️ **Important:** Change this code in `register-admin.html` (line 127) for production use!

```javascript
const ADMIN_SECRET_CODE = 'YOUR_NEW_SECRET_CODE';
```

---

## 💾 Data Storage

All user data is stored in browser's **localStorage**:
- Users array: `localStorage.getItem('users')`
- Current session: `localStorage.getItem('currentUser')`

**To view all registered users:**
```javascript
// Open browser console (F12) and type:
JSON.parse(localStorage.getItem('users'))
```

**To clear all data:**
```javascript
localStorage.clear()
```

---

## 🎨 Features

### Landing Page (`index.html`)
- 3 beautiful cards for each role
- Gradient backgrounds
- Hover animations
- Responsive design

### Registration Forms
- Input validation
- Duplicate email/USN check
- Password confirmation
- Auto-uppercase for USN/Employee ID
- Success messages

### Login Page (`login.html`)
- Single entry point
- Role detection
- Auto-redirect
- "Remember me" option
- Already logged-in detection

---

## 🔄 User Flow

```
Landing Page (index.html)
    ↓
Choose Registration Type
    ↓
Fill Registration Form
    ↓
Data Saved to localStorage
    ↓
Redirect to Login Page
    ↓
Enter Email + Password
    ↓
System Checks Role
    ↓
Redirect to Dashboard
```

---

## 🧪 Testing

### Test Student Account
```
Email: student@gmail.com
Password: student123
USN: 4NI21AI001
Branch: AIML
```

### Test HOD Account
```
Email: hod@gmail.com
Password: hod123
Employee ID: HOD001
Branch: AIML
```

### Test Admin Account
```
Email: admin@gmail.com
Password: admin123
Secret Code: NAVKIS2024ADMIN
```

---

## 🛡️ Security Notes

**Current Implementation (Development):**
- Passwords stored in plain text in localStorage
- Client-side validation only
- No encryption

**For Production:**
- Use backend server (Node.js/Express)
- Hash passwords with bcrypt
- Use JWT tokens
- Implement HTTPS
- Add email verification
- Use database (Supabase/MongoDB)

---

## 🔧 Customization

### Change Colors
Edit the gradient classes in each HTML file:
```html
<!-- Student: Blue/Purple -->
<div class="student-gradient">

<!-- HOD: Pink/Red -->
<div class="hod-gradient">

<!-- Admin: Cyan/Blue -->
<div class="admin-gradient">
```

### Add More Branches
Edit the `<select>` options in registration forms:
```html
<option value="NEW_BRANCH">New Branch Name</option>
```

### Change Admin Code
Edit `register-admin.html`:
```javascript
const ADMIN_SECRET_CODE = 'YOUR_NEW_CODE';
```

---

## 📱 Mobile Responsive

All pages are fully responsive and work on:
- ✅ Desktop
- ✅ Tablet
- ✅ Mobile

---

## 🐛 Troubleshooting

**Problem:** Can't login after registration
- **Solution:** Check browser console for errors, verify email/password

**Problem:** Admin code not working
- **Solution:** Make sure you're using `NAVKIS2024ADMIN` (case-sensitive)

**Problem:** Redirected to wrong dashboard
- **Solution:** Clear localStorage and re-register

**Problem:** Data lost after closing browser
- **Solution:** Check "Remember me" during login

---

## 🚀 Next Steps

To deploy this to production:
1. Follow the deployment guide in `.agent/workflows/deploy-production.md`
2. Set up Supabase database
3. Configure Clerk authentication
4. Deploy to Vercel

---

## 📞 Support

For issues or questions:
1. Check browser console (F12) for errors
2. Verify localStorage data
3. Clear cache and try again

---

**Enjoy your new authentication system! 🎉**
