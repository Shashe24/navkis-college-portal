import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import dotenv from 'dotenv';

dotenv.config({ path: './config.env' });

const router = express.Router();

// Admin secret code
const ADMIN_SECRET_CODE = 'NAVKIS2024ADMIN';

// Register new user
router.post('/register', async (req, res) => {
    try {
        const { email, password, fullName, phone, role, usn, branch, semester, batch, employeeId, adminCode } = req.body;

        // Validate required fields
        if (!email || !password || !fullName || !phone || !role) {
            return res.status(400).json({ error: 'Please provide all required fields' });
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ error: 'Email already registered' });
        }

        // Verify admin code if registering as admin
        if (role === 'admin') {
            if (adminCode !== ADMIN_SECRET_CODE) {
                return res.status(403).json({ error: 'Invalid admin secret code' });
            }
        }

        // Check if USN already exists for students
        if (role === 'student' && usn) {
            const existingStudent = await User.findOne({ usn });
            if (existingStudent) {
                return res.status(400).json({ error: 'USN already registered' });
            }
        }

        // Create new user
        const user = new User({
            email,
            password,
            fullName,
            phone,
            role,
            usn: role === 'student' ? usn : undefined,
            branch: (role === 'student' || role === 'hod') ? branch : undefined,
            semester: role === 'student' ? semester : undefined,
            batch: role === 'student' ? batch : undefined,
            employeeId: role === 'hod' ? employeeId : undefined
        });

        await user.save();

        // Generate JWT token
        const token = jwt.sign(
            { userId: user._id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.status(201).json({
            message: 'Registration successful',
            token,
            user: {
                id: user._id,
                email: user.email,
                fullName: user.fullName,
                role: user.role,
                usn: user.usn,
                branch: user.branch
            }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Registration failed. Please try again.' });
    }
});

// Login user
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Please provide email and password' });
        }

        // Find user
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        // Check password
        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        // Generate JWT token
        const token = jwt.sign(
            { userId: user._id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                email: user.email,
                fullName: user.fullName,
                role: user.role,
                usn: user.usn,
                branch: user.branch,
                semester: user.semester,
                batch: user.batch,
                employeeId: user.employeeId
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed. Please try again.' });
    }
});

export default router;
