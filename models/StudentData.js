import mongoose from 'mongoose';

const studentDataSchema = new mongoose.Schema({
    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    usn: {
        type: String,
        required: true,
        uppercase: true
    },
    studentName: {
        type: String,
        required: true
    },
    branch: {
        type: String,
        required: true
    },
    semester: {
        type: String,
        required: true
    },
    batch: {
        type: String,
        required: true
    },
    subjects: {
        type: Map,
        of: {
            internal: { type: Number, default: 0 },
            external: { type: Number, default: 0 }
        }
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Create compound index for efficient queries
studentDataSchema.index({ branch: 1, semester: 1, batch: 1 });
studentDataSchema.index({ usn: 1 });
studentDataSchema.index({ studentId: 1 });

const StudentData = mongoose.model('StudentData', studentDataSchema);

export default StudentData;
