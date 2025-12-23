# Authentication & Role-Based Access Strategy

## 🎯 Requirement
Single login page with automatic role detection and redirection based on Gmail ID pattern.

## 📧 Email Pattern Strategy

### Pattern 1: Email Domain-Based (Recommended)
```
Students:  <usn>@student.navkis.edu.in
           Example: 4NI21AI001@student.navkis.edu.in

HODs:      hod.<branch>@navkis.edu.in
           Example: hod.aiml@navkis.edu.in
                   hod.cse@navkis.edu.in

Admins:    admin@navkis.edu.in
           admin.<name>@navkis.edu.in
```

### Pattern 2: Gmail-Based (If using personal Gmail)
```
Students:  <usn>.student@gmail.com
           Example: 4ni21ai001.student@gmail.com

HODs:      hod.<branch>.navkis@gmail.com
           Example: hod.aiml.navkis@gmail.com

Admins:    admin.navkis@gmail.com
```

## 🔄 Authentication Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    Single Login Page                         │
│                  (Clerk Google OAuth)                        │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
              ┌──────────────────────┐
              │  Extract Email       │
              │  Detect Role         │
              └──────────┬───────────┘
                         │
         ┌───────────────┼───────────────┐
         │               │               │
         ▼               ▼               ▼
    ┌────────┐      ┌────────┐     ┌────────┐
    │ ADMIN  │      │  HOD   │     │STUDENT │
    │  Role  │      │  Role  │     │  Role  │
    └────┬───┘      └────┬───┘     └────┬───┘
         │               │               │
         ▼               ▼               ▼
    /admin/         /hod/           /student/
    dashboard       dashboard       dashboard
```

## 🛡️ Role Detection Logic

### JavaScript/TypeScript Implementation

```typescript
// utils/roleDetection.ts

export type UserRole = 'admin' | 'hod' | 'student';

export interface RoleInfo {
  role: UserRole;
  branch?: string;
  usn?: string;
}

/**
 * Detect user role from email address
 */
export function detectRoleFromEmail(email: string): RoleInfo {
  const emailLower = email.toLowerCase();
  
  // Admin detection
  if (emailLower.includes('admin')) {
    return { role: 'admin' };
  }
  
  // HOD detection
  if (emailLower.includes('hod')) {
    // Extract branch from email
    // Example: hod.aiml@navkis.edu.in -> AIML
    const branchMatch = emailLower.match(/hod\.([a-z]+)/);
    const branch = branchMatch ? branchMatch[1].toUpperCase() : undefined;
    
    return { 
      role: 'hod',
      branch 
    };
  }
  
  // Student detection (default)
  // Extract USN if present
  // Example: 4ni21ai001@student.navkis.edu.in -> 4NI21AI001
  const usnMatch = email.match(/^([0-9][a-z0-9]+)/i);
  const usn = usnMatch ? usnMatch[1].toUpperCase() : undefined;
  
  return { 
    role: 'student',
    usn 
  };
}

/**
 * Get redirect path based on role
 */
export function getRedirectPath(role: UserRole): string {
  const paths = {
    admin: '/admin/dashboard',
    hod: '/hod/dashboard',
    student: '/student/dashboard'
  };
  
  return paths[role];
}

/**
 * Check if user can access a specific path
 */
export function canAccessPath(userRole: UserRole, path: string): boolean {
  const rolePrefix = `/${userRole}/`;
  
  // Users can only access their own role's paths
  if (path.startsWith(rolePrefix)) {
    return true;
  }
  
  // Public paths accessible to all
  const publicPaths = ['/sign-in', '/sign-up', '/'];
  if (publicPaths.includes(path)) {
    return true;
  }
  
  return false;
}
```

## 🔧 Clerk Configuration

### Step 1: Configure Clerk for Google OAuth

```typescript
// middleware.ts
import { authMiddleware } from "@clerk/nextjs";
import { detectRoleFromEmail, getRedirectPath, canAccessPath } from "./utils/roleDetection";

export default authMiddleware({
  publicRoutes: ["/", "/sign-in", "/sign-up"],
  
  afterAuth(auth, req) {
    // User is not signed in
    if (!auth.userId) {
      return;
    }

    // Get user email
    const email = auth.sessionClaims?.email as string;
    
    if (!email) {
      return;
    }

    // Detect role from email
    const roleInfo = detectRoleFromEmail(email);
    
    // Check if user can access current path
    const currentPath = req.nextUrl.pathname;
    
    if (!canAccessPath(roleInfo.role, currentPath)) {
      // Redirect to appropriate dashboard
      const redirectPath = getRedirectPath(roleInfo.role);
      return Response.redirect(new URL(redirectPath, req.url));
    }
  }
});

export const config = {
  matcher: ["/((?!.+\\.[\\w]+$|_next).*)", "/", "/(api|trpc)(.*)"],
};
```

### Step 2: Store Role in User Metadata

```typescript
// app/api/webhooks/clerk/route.ts
import { Webhook } from 'svix';
import { headers } from 'next/headers';
import { WebhookEvent } from '@clerk/nextjs/server';
import { detectRoleFromEmail } from '@/utils/roleDetection';

export async function POST(req: Request) {
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;

  const headerPayload = headers();
  const svix_id = headerPayload.get("svix-id");
  const svix_timestamp = headerPayload.get("svix-timestamp");
  const svix_signature = headerPayload.get("svix-signature");

  const body = await req.text();
  const wh = new Webhook(WEBHOOK_SECRET);

  let evt: WebhookEvent;

  try {
    evt = wh.verify(body, {
      "svix-id": svix_id!,
      "svix-timestamp": svix_timestamp!,
      "svix-signature": svix_signature!,
    }) as WebhookEvent;
  } catch (err) {
    return new Response('Error verifying webhook', { status: 400 });
  }

  // Handle user.created event
  if (evt.type === 'user.created') {
    const { id, email_addresses } = evt.data;
    const email = email_addresses[0]?.email_address;

    if (email) {
      // Detect role from email
      const roleInfo = detectRoleFromEmail(email);

      // Update user metadata in Clerk
      await clerkClient.users.updateUserMetadata(id, {
        publicMetadata: {
          role: roleInfo.role,
          branch: roleInfo.branch,
          usn: roleInfo.usn,
        },
      });

      // Also create user in Supabase
      // ... (database sync logic)
    }
  }

  return new Response('', { status: 200 });
}
```

## 🎨 Login Page Implementation

```typescript
// app/sign-in/[[...sign-in]]/page.tsx
import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            NAVKIS College Portal
          </h1>
          <p className="text-gray-600 mt-2">
            Sign in with your college Gmail account
          </p>
        </div>
        
        <SignIn 
          appearance={{
            elements: {
              rootBox: "mx-auto",
              card: "shadow-xl"
            }
          }}
          redirectUrl="/auth/callback"
        />
        
        <div className="mt-6 text-center text-sm text-gray-600">
          <p>Use your official college email:</p>
          <ul className="mt-2 space-y-1">
            <li>Students: <code>usn@student.navkis.edu.in</code></li>
            <li>HODs: <code>hod.branch@navkis.edu.in</code></li>
            <li>Admin: <code>admin@navkis.edu.in</code></li>
          </ul>
        </div>
      </div>
    </div>
  );
}
```

## 🔒 Access Control Examples

### Protecting Routes

```typescript
// app/admin/dashboard/page.tsx
import { auth } from "@clerk/nextjs";
import { redirect } from "next/navigation";
import { detectRoleFromEmail } from "@/utils/roleDetection";

export default async function AdminDashboard() {
  const { userId, sessionClaims } = auth();
  
  if (!userId) {
    redirect('/sign-in');
  }
  
  const email = sessionClaims?.email as string;
  const roleInfo = detectRoleFromEmail(email);
  
  // Only admins can access
  if (roleInfo.role !== 'admin') {
    redirect('/unauthorized');
  }
  
  return (
    <div>
      <h1>Admin Dashboard</h1>
      {/* Admin content */}
    </div>
  );
}
```

### API Route Protection

```typescript
// app/api/students/route.ts
import { auth } from "@clerk/nextjs";
import { NextResponse } from "next/server";
import { detectRoleFromEmail } from "@/utils/roleDetection";

export async function GET(req: Request) {
  const { userId, sessionClaims } = auth();
  
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  const email = sessionClaims?.email as string;
  const roleInfo = detectRoleFromEmail(email);
  
  // Only admin and HOD can view all students
  if (!['admin', 'hod'].includes(roleInfo.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  
  // Fetch students...
  return NextResponse.json({ students: [] });
}
```

## 📋 Email Whitelist (Optional Security Layer)

```typescript
// utils/emailWhitelist.ts

const ALLOWED_DOMAINS = [
  'navkis.edu.in',
  'student.navkis.edu.in',
  // Add more allowed domains
];

const ALLOWED_EMAILS = [
  'admin@navkis.edu.in',
  'hod.aiml@navkis.edu.in',
  'hod.cse@navkis.edu.in',
  // Add specific allowed emails
];

export function isEmailAllowed(email: string): boolean {
  const emailLower = email.toLowerCase();
  
  // Check if email is in whitelist
  if (ALLOWED_EMAILS.includes(emailLower)) {
    return true;
  }
  
  // Check if domain is allowed
  const domain = emailLower.split('@')[1];
  return ALLOWED_DOMAINS.includes(domain);
}
```

## 🚀 Implementation Checklist

- [ ] Set up Clerk with Google OAuth
- [ ] Configure email domain restrictions in Clerk
- [ ] Implement role detection utility
- [ ] Create middleware for automatic redirection
- [ ] Set up Clerk webhooks for user creation
- [ ] Protect all routes with role checks
- [ ] Create role-specific dashboards
- [ ] Test with different email patterns
- [ ] Add email whitelist (optional)
- [ ] Document email format for users

## 🎯 Benefits of This Approach

✅ **Single Login Page** - One entry point for all users
✅ **Automatic Role Detection** - No manual role selection
✅ **Secure** - Email-based verification
✅ **Scalable** - Easy to add new roles
✅ **User-Friendly** - No confusion about which portal to use
✅ **Maintainable** - Centralized authentication logic

---

**Next Steps**: Would you like me to implement this authentication system in your project?
