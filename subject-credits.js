/**
 * VTU Subject Credits Mapping
 * Default credit values for common subjects
 * Update this mapping based on your curriculum
 */

const SUBJECT_CREDITS = {
  // Common AI/ML subjects
  'machine learning': 4,
  'deep learning': 4,
  'artificial intelligence': 4,
  'data science': 4,
  'natural language processing': 3,
  'computer vision': 3,
  'neural networks': 4,

  // Core CS subjects
  'data structures': 4,
  'algorithms': 4,
  'database management': 4,
  'operating systems': 4,
  'computer networks': 4,
  'software engineering': 3,
  'web technologies': 3,
  'cloud computing': 3,

  // Mathematics subjects
  'mathematics': 4,
  'statistics': 3,
  'probability': 3,
  'linear algebra': 4,

  // Other subjects
  'python programming': 3,
  'java programming': 3,
  'c programming': 3,
  'project': 2,
  'seminar': 1,
  'internship': 2
};

// Default credit value if subject not found in mapping
const DEFAULT_CREDITS = 4;

/**
 * Get credits for a subject
 * @param {string} subjectName - Name of the subject
 * @param {string} branch - Branch name (optional, for dynamic credits)
 * @param {string} semester - Semester name (optional, for dynamic credits)
 * @returns {number} Credit value for the subject
 */
function getSubjectCredits(subjectName, branch = null, semester = null) {
  if (!subjectName) return DEFAULT_CREDITS;

  const normalized = subjectName.toLowerCase().trim();

  // Try to get credits from admin-configured localStorage first
  if (branch && semester) {
    const creditsKey = `subject_credits_${branch}_${semester}`;
    const storedCredits = localStorage.getItem(creditsKey);

    if (storedCredits) {
      try {
        const creditsMap = JSON.parse(storedCredits);
        // Check if this specific subject has configured credits
        if (creditsMap[normalized] !== undefined) {
          return parseInt(creditsMap[normalized]) || DEFAULT_CREDITS;
        }
      } catch (e) {
        console.error('Error parsing subject credits from localStorage:', e);
      }
    }
  }

  // Fall back to hardcoded SUBJECT_CREDITS map
  return SUBJECT_CREDITS[normalized] || DEFAULT_CREDITS;
}

/**
 * Convert marks percentage to VTU grade points
 * @param {number} marks - Marks percentage (0-100)
 * @returns {number} Grade points (0-10)
 */
function marksToGradePoint(marks) {
  if (marks >= 90) return 10; // O (Outstanding)
  if (marks >= 80) return 9;  // A+ (Excellent)
  if (marks >= 70) return 8;  // A (Very Good)
  if (marks >= 60) return 7;  // B+ (Good)
  if (marks >= 55) return 6;  // B (Above Average)
  if (marks >= 50) return 5;  // C (Average)
  if (marks >= 40) return 4;  // P (Pass)
  return 0;                   // F (Fail)
}

/**
 * Get letter grade from marks
 * @param {number} marks - Marks percentage (0-100)
 * @returns {string} Letter grade
 */
function marksToLetterGrade(marks) {
  if (marks >= 90) return 'O';
  if (marks >= 80) return 'A+';
  if (marks >= 70) return 'A';
  if (marks >= 60) return 'B+';
  if (marks >= 55) return 'B';
  if (marks >= 50) return 'C';
  if (marks >= 40) return 'P';
  return 'F';
}

/**
 * Get letter grade from grade points
 * @param {number} gp - Grade points (0-10)
 * @returns {string} Letter grade
 */
function gradePointToLetterGrade(gp) {
  if (gp >= 10) return 'O';
  if (gp >= 9) return 'A+';
  if (gp >= 8) return 'A';
  if (gp >= 7) return 'B+';
  if (gp >= 6) return 'B';
  if (gp >= 5) return 'C';
  if (gp >= 4) return 'P';
  return 'F';
}
