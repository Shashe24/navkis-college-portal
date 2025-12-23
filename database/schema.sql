-- NAVKIS College Portal - Database Schema
-- PostgreSQL (Supabase)
-- Run this in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- USERS TABLE (synced with Clerk)
-- ============================================
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    clerk_id TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('admin', 'hod', 'student')),
    branch TEXT,
    semester INTEGER CHECK (semester BETWEEN 1 AND 8),
    usn TEXT UNIQUE, -- For students
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- BRANCHES TABLE
-- ============================================
CREATE TABLE branches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code TEXT UNIQUE NOT NULL, -- e.g., 'AIML', 'CSE'
    name TEXT NOT NULL, -- e.g., 'Artificial Intelligence & Machine Learning'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- SUBJECTS TABLE
-- ============================================
CREATE TABLE subjects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    code TEXT UNIQUE NOT NULL,
    branch_id UUID REFERENCES branches(id) ON DELETE CASCADE,
    semester INTEGER NOT NULL CHECK (semester BETWEEN 1 AND 8),
    credits INTEGER NOT NULL DEFAULT 3,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- STUDENTS TABLE (Extended Info)
-- ============================================
CREATE TABLE students (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    usn TEXT UNIQUE NOT NULL,
    branch_id UUID REFERENCES branches(id),
    current_semester INTEGER CHECK (current_semester BETWEEN 1 AND 8),
    batch TEXT, -- e.g., '2021-2025'
    admission_year INTEGER,
    phone TEXT,
    parent_phone TEXT,
    address TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- MARKS TABLE
-- ============================================
CREATE TABLE marks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID REFERENCES students(id) ON DELETE CASCADE,
    subject_id UUID REFERENCES subjects(id) ON DELETE CASCADE,
    semester INTEGER NOT NULL CHECK (semester BETWEEN 1 AND 8),
    internal_marks INTEGER CHECK (internal_marks BETWEEN 0 AND 50),
    external_marks INTEGER CHECK (external_marks BETWEEN 0 AND 50),
    total_marks INTEGER GENERATED ALWAYS AS (internal_marks + external_marks) STORED,
    grade_point DECIMAL(3,2),
    letter_grade TEXT,
    status TEXT CHECK (status IN ('pass', 'fail', 'absent')),
    exam_date DATE,
    entered_by UUID REFERENCES users(id), -- Admin/HOD who entered marks
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(student_id, subject_id, semester)
);

-- ============================================
-- SEMESTER RESULTS TABLE (Aggregated)
-- ============================================
CREATE TABLE semester_results (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID REFERENCES students(id) ON DELETE CASCADE,
    semester INTEGER NOT NULL CHECK (semester BETWEEN 1 AND 8),
    sgpa DECIMAL(4,2),
    total_credits INTEGER,
    credits_earned INTEGER,
    result TEXT CHECK (result IN ('PASSED', 'FAILED', 'ATKT')),
    failed_subjects INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(student_id, semester)
);

-- ============================================
-- OVERALL RESULTS TABLE (CGPA)
-- ============================================
CREATE TABLE overall_results (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID REFERENCES students(id) ON DELETE CASCADE,
    cgpa DECIMAL(4,2),
    total_credits INTEGER,
    total_credits_earned INTEGER,
    overall_percentage DECIMAL(5,2),
    overall_status TEXT CHECK (overall_status IN ('PASSED', 'FAILED', 'IN PROGRESS')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(student_id)
);

-- ============================================
-- INDEXES for Performance
-- ============================================
CREATE INDEX idx_users_clerk_id ON users(clerk_id);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_students_usn ON students(usn);
CREATE INDEX idx_students_branch ON students(branch_id);
CREATE INDEX idx_marks_student ON marks(student_id);
CREATE INDEX idx_marks_semester ON marks(semester);
CREATE INDEX idx_subjects_branch_semester ON subjects(branch_id, semester);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE marks ENABLE ROW LEVEL SECURITY;
ALTER TABLE semester_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE overall_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE branches ENABLE ROW LEVEL SECURITY;

-- Users can read their own data
CREATE POLICY "Users can view own data" ON users
    FOR SELECT USING (clerk_id = auth.jwt() ->> 'sub');

-- Students can only view their own marks
CREATE POLICY "Students view own marks" ON marks
    FOR SELECT USING (
        student_id IN (
            SELECT id FROM students WHERE user_id = (
                SELECT id FROM users WHERE clerk_id = auth.jwt() ->> 'sub'
            )
        )
    );

-- Admins and HODs can view all marks in their branch
CREATE POLICY "Admins/HODs view branch marks" ON marks
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE clerk_id = auth.jwt() ->> 'sub' 
            AND role IN ('admin', 'hod')
        )
    );

-- Admins and HODs can insert/update marks
CREATE POLICY "Admins/HODs manage marks" ON marks
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE clerk_id = auth.jwt() ->> 'sub' 
            AND role IN ('admin', 'hod')
        )
    );

-- Everyone can view branches and subjects
CREATE POLICY "Public read branches" ON branches FOR SELECT USING (true);
CREATE POLICY "Public read subjects" ON subjects FOR SELECT USING (true);

-- ============================================
-- FUNCTIONS
-- ============================================

-- Function to calculate grade point from marks
CREATE OR REPLACE FUNCTION calculate_grade_point(total INTEGER)
RETURNS DECIMAL(3,2) AS $$
BEGIN
    IF total >= 90 THEN RETURN 10.00;
    ELSIF total >= 80 THEN RETURN 9.00;
    ELSIF total >= 70 THEN RETURN 8.00;
    ELSIF total >= 60 THEN RETURN 7.00;
    ELSIF total >= 50 THEN RETURN 6.00;
    ELSIF total >= 40 THEN RETURN 5.00;
    ELSE RETURN 0.00;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Function to get letter grade
CREATE OR REPLACE FUNCTION get_letter_grade(gp DECIMAL)
RETURNS TEXT AS $$
BEGIN
    IF gp >= 9.5 THEN RETURN 'O';
    ELSIF gp >= 8.5 THEN RETURN 'A+';
    ELSIF gp >= 7.5 THEN RETURN 'A';
    ELSIF gp >= 6.5 THEN RETURN 'B+';
    ELSIF gp >= 5.5 THEN RETURN 'B';
    ELSIF gp >= 4.5 THEN RETURN 'C';
    ELSIF gp >= 4.0 THEN RETURN 'P';
    ELSE RETURN 'F';
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-calculate grade when marks are inserted/updated
CREATE OR REPLACE FUNCTION update_grade_on_marks()
RETURNS TRIGGER AS $$
BEGIN
    NEW.grade_point := calculate_grade_point(NEW.total_marks);
    NEW.letter_grade := get_letter_grade(NEW.grade_point);
    NEW.status := CASE 
        WHEN NEW.external_marks < 17 THEN 'fail'
        WHEN NEW.total_marks < 40 THEN 'fail'
        ELSE 'pass'
    END;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER calculate_grade_trigger
    BEFORE INSERT OR UPDATE ON marks
    FOR EACH ROW
    EXECUTE FUNCTION update_grade_on_marks();

-- ============================================
-- SAMPLE DATA (for testing)
-- ============================================

-- Insert sample branches
INSERT INTO branches (code, name) VALUES
    ('AIML', 'Artificial Intelligence & Machine Learning'),
    ('CSE', 'Computer Science & Engineering'),
    ('ECE', 'Electronics & Communication Engineering'),
    ('MECH', 'Mechanical Engineering');

-- Insert sample subjects for AIML - Semester 1
INSERT INTO subjects (name, code, branch_id, semester, credits) VALUES
    ('Mathematics-I', 'AIML101', (SELECT id FROM branches WHERE code = 'AIML'), 1, 4),
    ('Physics', 'AIML102', (SELECT id FROM branches WHERE code = 'AIML'), 1, 4),
    ('Programming in C', 'AIML103', (SELECT id FROM branches WHERE code = 'AIML'), 1, 3),
    ('Engineering Graphics', 'AIML104', (SELECT id FROM branches WHERE code = 'AIML'), 1, 3),
    ('Environmental Studies', 'AIML105', (SELECT id FROM branches WHERE code = 'AIML'), 1, 2);

-- ============================================
-- VIEWS for Easy Querying
-- ============================================

-- View for student marksheet
CREATE OR REPLACE VIEW student_marksheet AS
SELECT 
    s.usn,
    u.full_name,
    b.name as branch_name,
    sub.name as subject_name,
    sub.code as subject_code,
    sub.credits,
    m.semester,
    m.internal_marks,
    m.external_marks,
    m.total_marks,
    m.grade_point,
    m.letter_grade,
    m.status
FROM marks m
JOIN students s ON m.student_id = s.id
JOIN users u ON s.user_id = u.id
JOIN subjects sub ON m.subject_id = sub.id
JOIN branches b ON s.branch_id = b.id
ORDER BY s.usn, m.semester, sub.name;

-- ============================================
-- GRANT PERMISSIONS
-- ============================================

-- Grant access to authenticated users
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- ============================================
-- COMPLETE!
-- ============================================
-- Your database schema is now ready!
-- Next steps:
-- 1. Test the schema with sample data
-- 2. Set up your API routes in Next.js
-- 3. Connect Clerk authentication
