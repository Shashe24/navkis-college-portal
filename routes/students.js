import express from 'express';
import StudentData from '../models/StudentData.js';
import User from '../models/User.js';
import { auth, isAdmin, isHOD } from '../middleware/auth.js';

const router = express.Router();

// Get student's own data (for students)
router.get('/me', auth, async (req, res) => {
    try {
        const studentData = await StudentData.find({ studentId: req.user.userId });
        res.json(studentData);
    } catch (error) {
        console.error('Error fetching student data:', error);
        res.status(500).json({ error: 'Failed to fetch student data' });
    }
});

// Get all students by branch/semester/batch (for HOD and Admin)
router.get('/branch/:branch/semester/:semester/batch/:batch', auth, async (req, res) => {
    try {
        const { branch, semester, batch } = req.params;

        const students = await StudentData.find({
            branch,
            semester,
            batch
        });

        res.json(students);
    } catch (error) {
        console.error('Error fetching students:', error);
        res.status(500).json({ error: 'Failed to fetch students' });
    }
});

// Add or update student data (Admin only)
router.post('/data', auth, isAdmin, async (req, res) => {
    try {
        const { students, branch, semester, batch } = req.body;

        if (!students || !Array.isArray(students)) {
            return res.status(400).json({ error: 'Invalid student data' });
        }

        const savedStudents = [];

        for (const student of students) {
            const { student_id, student_name, ...subjects } = student;

            // Find or create student data
            let studentData = await StudentData.findOne({
                usn: student_id,
                branch,
                semester,
                batch
            });

            if (studentData) {
                // Update existing
                studentData.subjects = new Map(Object.entries(subjects));
                studentData.updatedAt = new Date();
            } else {
                // Find user by USN
                const user = await User.findOne({ usn: student_id });

                // Create new
                studentData = new StudentData({
                    studentId: user ? user._id : null,
                    usn: student_id,
                    studentName: student_name,
                    branch,
                    semester,
                    batch,
                    subjects: new Map(Object.entries(subjects))
                });
            }

            await studentData.save();
            savedStudents.push(studentData);
        }

        res.json({
            message: 'Student data saved successfully',
            count: savedStudents.length,
            students: savedStudents
        });
    } catch (error) {
        console.error('Error saving student data:', error);
        res.status(500).json({ error: 'Failed to save student data' });
    }
});

// Delete student (Admin only)
router.delete('/:id', auth, isAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        const deletedStudent = await StudentData.findByIdAndDelete(id);

        if (!deletedStudent) {
            return res.status(404).json({ error: 'Student not found' });
        }

        res.json({ message: 'Student deleted successfully' });
    } catch (error) {
        console.error('Error deleting student:', error);
        res.status(500).json({ error: 'Failed to delete student' });
    }
});

export default router;
