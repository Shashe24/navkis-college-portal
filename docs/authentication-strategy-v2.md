# Registration & Login Flow - Updated Strategy

## 🎯 New Requirement
- **Separate registration pages** for each role (Student, HOD, Admin)
- Users can register with **any Gmail ID**
- **Single login page** for all users
- System remembers the role from registration
- Automatic redirection to correct dashboard after login

---

## 🔄 Complete User Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                     Landing Page (/)                             │
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │   Register   │  │   Register   │  │   Register   │         │
│  │  as Student  │  │   as HOD     │  │  as Admin    │         │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘         │
│         │                  │                  │                  │
└─────────┼──────────────────┼──────────────────┼─────────────────┘
          │                  │                  │
          ▼                  ▼                  ▼
   ┌─────────────┐    ┌─────────────┐   ┌─────────────┐
   │  /register/ │    │  /register/ │   │  /register/ │
   │   student   │    │     hod     │   │    admin    │
   └──────┬──────┘    └──────┬──────┘   └──────┬──────┘
          │                  │                  │
          │  Register with   │                  │
          │  any Gmail ID    │                  │
          │                  │                  │
          └──────────────────┴──────────────────┘
                             │
                             ▼
                    ┌────────────────┐
                    │ Store in DB:   │
                    │ - Email        │
                    │ - Role         │
                    │ - Branch (HOD) │
                    │ - USN (Student)│
                    └────────┬───────┘
                             │
                             ▼
          ┌──────────────────────────────────────┐
          │      Single Login Page (/login)       │
          │    User enters registered Gmail       │
          └──────────────────┬───────────────────┘
                             │
                             ▼
                    ┌────────────────┐
                    │ Check DB for   │
                    │ user's role    │
                    └────────┬───────┘
                             │
          ┌──────────────────┼──────────────────┐
          │                  │                  │
          ▼                  ▼                  ▼
    ┌─────────┐        ┌─────────┐       ┌─────────┐
    │ Student │        │   HOD   │       │  Admin  │
    │Dashboard│        │Dashboard│       │Dashboard│
    └─────────┘        └─────────┘       └─────────┘
```

---

## 📝 Registration Forms

### 1. Student Registration (`/register/student`)

**Fields:**
- Full Name
- USN (University Seat Number)
- Gmail ID (any Gmail)
- Branch (AIML, CSE, ECE, MECH)
- Current Semester (1-8)
- Batch (e.g., 2021-2025)
- Phone Number
- Password

**Example:**
```
Name: Rajesh Kumar
USN: 4NI21AI001
Gmail: rajesh.kumar@gmail.com  ← Any Gmail allowed
Branch: AIML
Semester: 6
Batch: 2021-2025
Phone: 9876543210
Password: ********
```

### 2. HOD Registration (`/register/hod`)

**Fields:**
- Full Name
- Gmail ID (any Gmail)
- Branch (AIML, CSE, ECE, MECH)
- Employee ID
- Phone Number
- Password

**Example:**
```
Name: Dr. Suresh Patil
Gmail: suresh.patil@gmail.com  ← Any Gmail allowed
Branch: AIML
Employee ID: HOD001
Phone: 9876543211
Password: ********
```

### 3. Admin Registration (`/register/admin`)

**Fields:**
- Full Name
- Gmail ID (fixed: admin@navkis.edu.in)
- Admin Code (secret code for verification)
- Phone Number
- Password

**Example:**
```
Name: Principal
Gmail: admin@navkis.edu.in  ← Fixed
Admin Code: NAVKIS2024  ← Secret code
Phone: 9876543212
Password: ********
```

---

## 🗄️ Database Schema Update

```sql
-- Updated users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('admin', 'hod', 'student')),
    password_hash TEXT NOT NULL,
    
    -- Student-specific fields
    usn TEXT UNIQUE,
    branch TEXT,
    semester INTEGER CHECK (semester BETWEEN 1 AND 8),
    batch TEXT,
    
    -- HOD-specific fields
    employee_id TEXT UNIQUE,
    
    -- Common fields
    phone TEXT,
    is_active BOOLEAN DEFAULT true,
    email_verified BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for fast email lookup during login
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
```

---

## 🔐 Authentication Flow

### Registration Process

```typescript
// API: /api/register/student
async function registerStudent(data: StudentRegistrationData) {
  // 1. Validate input
  if (!isValidEmail(data.email)) {
    throw new Error('Invalid email');
  }
  
  // 2. Check if email already exists
  const existingUser = await db.users.findByEmail(data.email);
  if (existingUser) {
    throw new Error('Email already registered');
  }
  
  // 3. Hash password
  const passwordHash = await bcrypt.hash(data.password, 10);
  
  // 4. Create user in database
  const user = await db.users.create({
    email: data.email,
    full_name: data.fullName,
    role: 'student',
    usn: data.usn,
    branch: data.branch,
    semester: data.semester,
    batch: data.batch,
    phone: data.phone,
    password_hash: passwordHash
  });
  
  // 5. Send verification email (optional)
  await sendVerificationEmail(user.email);
  
  // 6. Return success
  return { success: true, userId: user.id };
}
```

### Login Process

```typescript
// API: /api/login
async function login(email: string, password: string) {
  // 1. Find user by email
  const user = await db.users.findByEmail(email);
  if (!user) {
    throw new Error('Invalid credentials');
  }
  
  // 2. Verify password
  const isValid = await bcrypt.compare(password, user.password_hash);
  if (!isValid) {
    throw new Error('Invalid credentials');
  }
  
  // 3. Check if account is active
  if (!user.is_active) {
    throw new Error('Account is disabled');
  }
  
  // 4. Create session/JWT token
  const token = jwt.sign(
    { 
      userId: user.id, 
      email: user.email, 
      role: user.role,
      branch: user.branch 
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
  
  // 5. Return token and redirect path
  return {
    token,
    redirectTo: getRedirectPath(user.role),
    user: {
      id: user.id,
      email: user.email,
      name: user.full_name,
      role: user.role
    }
  };
}
```

---

## 🎨 UI Components

### Landing Page (`/`)

```tsx
export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold text-center mb-12">
          NAVKIS College Portal
        </h1>
        
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {/* Student Card */}
          <div className="bg-white rounded-xl shadow-lg p-8">
            <div className="text-center">
              <div className="text-5xl mb-4">🎓</div>
              <h2 className="text-2xl font-bold mb-4">Student</h2>
              <p className="text-gray-600 mb-6">
                Register to view your marks and results
              </p>
              <Link href="/register/student">
                <button className="w-full bg-blue-600 text-white py-3 rounded-lg">
                  Register as Student
                </button>
              </Link>
            </div>
          </div>
          
          {/* HOD Card */}
          <div className="bg-white rounded-xl shadow-lg p-8">
            <div className="text-center">
              <div className="text-5xl mb-4">👨‍🏫</div>
              <h2 className="text-2xl font-bold mb-4">HOD</h2>
              <p className="text-gray-600 mb-6">
                Register to manage your department
              </p>
              <Link href="/register/hod">
                <button className="w-full bg-green-600 text-white py-3 rounded-lg">
                  Register as HOD
                </button>
              </Link>
            </div>
          </div>
          
          {/* Admin Card */}
          <div className="bg-white rounded-xl shadow-lg p-8">
            <div className="text-center">
              <div className="text-5xl mb-4">👨‍💼</div>
              <h2 className="text-2xl font-bold mb-4">Admin</h2>
              <p className="text-gray-600 mb-6">
                Register to manage the entire portal
              </p>
              <Link href="/register/admin">
                <button className="w-full bg-purple-600 text-white py-3 rounded-lg">
                  Register as Admin
                </button>
              </Link>
            </div>
          </div>
        </div>
        
        <div className="text-center mt-12">
          <p className="text-gray-600 mb-4">Already have an account?</p>
          <Link href="/login">
            <button className="bg-gray-800 text-white px-8 py-3 rounded-lg">
              Login Here
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}
```

### Single Login Page (`/login`)

```tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (data.success) {
        // Store token
        localStorage.setItem('token', data.token);
        
        // Redirect based on role
        router.push(data.redirectTo);
      } else {
        alert(data.error || 'Login failed');
      }
    } catch (error) {
      alert('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="bg-white p-8 rounded-xl shadow-xl max-w-md w-full">
        <h1 className="text-3xl font-bold text-center mb-8">
          Login to NAVKIS Portal
        </h1>
        
        <form onSubmit={handleLogin}>
          <div className="mb-4">
            <label className="block text-gray-700 mb-2">Gmail ID</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border rounded-lg"
              placeholder="your.email@gmail.com"
              required
            />
          </div>
          
          <div className="mb-6">
            <label className="block text-gray-700 mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border rounded-lg"
              placeholder="Enter your password"
              required
            />
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        
        <div className="mt-6 text-center">
          <p className="text-gray-600">Don't have an account?</p>
          <Link href="/" className="text-blue-600 hover:underline">
            Register here
          </Link>
        </div>
      </div>
    </div>
  );
}
```

---

## 🔒 Security Features

### 1. Password Hashing
```typescript
import bcrypt from 'bcryptjs';

// During registration
const hashedPassword = await bcrypt.hash(password, 10);

// During login
const isValid = await bcrypt.compare(password, user.password_hash);
```

### 2. JWT Token
```typescript
import jwt from 'jsonwebtoken';

// Create token
const token = jwt.sign(
  { userId, email, role },
  process.env.JWT_SECRET,
  { expiresIn: '7d' }
);

// Verify token
const decoded = jwt.verify(token, process.env.JWT_SECRET);
```

### 3. Admin Code Verification
```typescript
// Only allow admin registration with correct code
const ADMIN_SECRET_CODE = process.env.ADMIN_SECRET_CODE;

if (adminCode !== ADMIN_SECRET_CODE) {
  throw new Error('Invalid admin code');
}
```

---

## 📋 Implementation Checklist

- [ ] Create landing page with 3 registration options
- [ ] Create student registration form
- [ ] Create HOD registration form
- [ ] Create admin registration form (with secret code)
- [ ] Create single login page
- [ ] Implement password hashing
- [ ] Implement JWT authentication
- [ ] Create API routes for registration
- [ ] Create API route for login
- [ ] Add email validation
- [ ] Add duplicate email check
- [ ] Implement session management
- [ ] Add "Forgot Password" feature
- [ ] Add email verification (optional)

---

## 🎯 Benefits

✅ **Flexible** - Users can use any Gmail ID
✅ **Secure** - Password hashing + JWT tokens
✅ **Simple** - One login page for everyone
✅ **Controlled** - Admin needs secret code
✅ **Scalable** - Easy to add new roles
✅ **User-Friendly** - Clear registration process

---

**Next**: Would you like me to create the actual registration forms and login page code?
