import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config({ path: './config.env' });

// Middleware to verify JWT token
export const auth = async (req, res, next) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '');

        if (!token) {
            return res.status(401).json({ error: 'No authentication token provided' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        res.status(401).json({ error: 'Invalid or expired token' });
    }
};

// Middleware to check if user is admin
export const isAdmin = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Access denied. Admin only.' });
    }
    next();
};

// Middleware to check if user is HOD
export const isHOD = (req, res, next) => {
    if (req.user.role !== 'hod') {
        return res.status(403).json({ error: 'Access denied. HOD only.' });
    }
    next();
};

// Middleware to check if user is student
export const isStudent = (req, res, next) => {
    if (req.user.role !== 'student') {
        return res.status(403).json({ error: 'Access denied. Student only.' });
    }
    next();
};
