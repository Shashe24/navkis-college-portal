import mongoose from 'mongoose';

const subjectConfigSchema = new mongoose.Schema({
    branch: {
        type: String,
        required: true
    },
    semester: {
        type: String,
        required: true
    },
    subjects: {
        type: Map,
        of: Number, // Subject name -> credits
        default: {}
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

// Create compound unique index
subjectConfigSchema.index({ branch: 1, semester: 1 }, { unique: true });

const SubjectConfig = mongoose.model('SubjectConfig', subjectConfigSchema);

export default SubjectConfig;
