/**
 * Role Detection Utility
 * Automatically detects user role from email address
 */

export type UserRole = 'admin' | 'hod' | 'student';

export interface RoleInfo {
    role: UserRole;
    branch?: string;
    usn?: string;
    email: string;
}

/**
 * Email patterns for role detection
 */
const EMAIL_PATTERNS = {
    // Admin patterns
    admin: [
        /^admin@/i,
        /^admin\./i,
        /@admin\./i
    ],

    // HOD patterns
    hod: [
        /^hod\./i,
        /^hod@/i,
        /@hod\./i
    ],

    // Student patterns (anything with student or USN format)
    student: [
        /@student\./i,
        /^[0-9][a-z0-9]+@/i, // USN pattern: starts with number
        /\.student@/i
    ]
};

/**
 * Detect user role from email address
 * 
 * @param email - User's email address
 * @returns RoleInfo object with role, branch, and USN
 * 
 * @example
 * detectRoleFromEmail('admin@navkis.edu.in') 
 * // Returns: { role: 'admin', email: 'admin@navkis.edu.in' }
 * 
 * detectRoleFromEmail('hod.aiml@navkis.edu.in')
 * // Returns: { role: 'hod', branch: 'AIML', email: '...' }
 * 
 * detectRoleFromEmail('4ni21ai001@student.navkis.edu.in')
 * // Returns: { role: 'student', usn: '4NI21AI001', email: '...' }
 */
export function detectRoleFromEmail(email: string): RoleInfo {
    const emailLower = email.toLowerCase();

    // Check for Admin
    if (EMAIL_PATTERNS.admin.some(pattern => pattern.test(emailLower))) {
        return {
            role: 'admin',
            email
        };
    }

    // Check for HOD
    if (EMAIL_PATTERNS.hod.some(pattern => pattern.test(emailLower))) {
        // Extract branch from email
        // Examples:
        // hod.aiml@navkis.edu.in -> AIML
        // hod.cse@navkis.edu.in -> CSE
        const branchMatch = emailLower.match(/hod\.([a-z]+)/);
        const branch = branchMatch ? branchMatch[1].toUpperCase() : undefined;

        return {
            role: 'hod',
            branch,
            email
        };
    }

    // Default to Student
    // Extract USN if present
    // Examples:
    // 4ni21ai001@student.navkis.edu.in -> 4NI21AI001
    // 4ni21ai001.student@gmail.com -> 4NI21AI001
    const usnMatch = email.match(/^([0-9][a-z0-9]+)/i);
    const usn = usnMatch ? usnMatch[1].toUpperCase() : undefined;

    return {
        role: 'student',
        usn,
        email
    };
}

/**
 * Get redirect path based on role
 * 
 * @param role - User's role
 * @returns Path to redirect to
 */
export function getRedirectPath(role: UserRole): string {
    const paths: Record<UserRole, string> = {
        admin: '/admin/dashboard',
        hod: '/hod/dashboard',
        student: '/student/dashboard'
    };

    return paths[role];
}

/**
 * Check if user can access a specific path
 * 
 * @param userRole - User's role
 * @param path - Path to check access for
 * @returns true if user can access the path
 */
export function canAccessPath(userRole: UserRole, path: string): boolean {
    // Remove trailing slash for consistent comparison
    const normalizedPath = path.replace(/\/$/, '');

    // Public paths accessible to all
    const publicPaths = [
        '',
        '/',
        '/sign-in',
        '/sign-up',
        '/auth/callback',
        '/unauthorized'
    ];

    if (publicPaths.includes(normalizedPath)) {
        return true;
    }

    // Check if path starts with user's role
    const rolePrefix = `/${userRole}`;

    if (normalizedPath.startsWith(rolePrefix)) {
        return true;
    }

    // API routes - check role-specific access
    if (normalizedPath.startsWith('/api')) {
        // Admin can access all API routes
        if (userRole === 'admin') {
            return true;
        }

        // HOD can access student and marks APIs
        if (userRole === 'hod') {
            return normalizedPath.includes('/students') ||
                normalizedPath.includes('/marks') ||
                normalizedPath.includes('/subjects');
        }

        // Students can only access their own data
        if (userRole === 'student') {
            return normalizedPath.includes('/student/');
        }
    }

    return false;
}

/**
 * Get user-friendly role name
 */
export function getRoleName(role: UserRole): string {
    const names: Record<UserRole, string> = {
        admin: 'Administrator',
        hod: 'Head of Department',
        student: 'Student'
    };

    return names[role];
}

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Check if email is from allowed domain
 */
export function isAllowedDomain(email: string): boolean {
    const allowedDomains = [
        'navkis.edu.in',
        'student.navkis.edu.in',
        'gmail.com' // Remove this in production if you want to restrict to college emails only
    ];

    const domain = email.toLowerCase().split('@')[1];
    return allowedDomains.includes(domain);
}

/**
 * Extract branch code from email
 */
export function extractBranchFromEmail(email: string): string | undefined {
    const emailLower = email.toLowerCase();

    // Try to extract from HOD email
    const hodMatch = emailLower.match(/hod\.([a-z]+)/);
    if (hodMatch) {
        return hodMatch[1].toUpperCase();
    }

    // Try to extract from USN (e.g., 4NI21AI001 -> AI)
    const usnMatch = email.match(/[0-9][a-z]{2}[0-9]{2}([a-z]+)[0-9]+/i);
    if (usnMatch) {
        return usnMatch[1].toUpperCase();
    }

    return undefined;
}
