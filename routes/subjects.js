import express from 'express';
import SubjectConfig from '../models/SubjectConfig.js';
import { auth, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// Get subject configuration for a branch/semester
router.get('/:branch/:semester', auth, async (req, res) => {
    try {
        const { branch, semester } = req.params;

        let config = await SubjectConfig.findOne({ branch, semester });

        // If no config exists, return default 4 credits for all subjects
        if (!config) {
            return res.json({ subjects: {} });
        }

        // Convert Map to object
        const subjects = Object.fromEntries(config.subjects);

        res.json({ subjects });
    } catch (error) {
        console.error('Error fetching subject config:', error);
        res.status(500).json({ error: 'Failed to fetch subject configuration' });
    }
});

// Create or update subject configuration (Admin only)
router.post('/', auth, isAdmin, async (req, res) => {
    try {
        const { branch, semester, subjects } = req.body;

        if (!branch || !semester || !subjects) {
            return res.status(400).json({ error: 'Please provide branch, semester, and subjects' });
        }

        let config = await SubjectConfig.findOne({ branch, semester });

        if (config) {
            // Update existing
            config.subjects = new Map(Object.entries(subjects));
            config.updatedAt = new Date();
        } else {
            // Create new
            config = new SubjectConfig({
                branch,
                semester,
                subjects: new Map(Object.entries(subjects))
            });
        }

        await config.save();

        res.json({
            message: 'Subject configuration saved successfully',
            config: {
                branch: config.branch,
                semester: config.semester,
                subjects: Object.fromEntries(config.subjects)
            }
        });
    } catch (error) {
        console.error('Error saving subject config:', error);
        res.status(500).json({ error: 'Failed to save subject configuration' });
    }
});

export default router;
