const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { getUserCourses, saveUserCourses } = require('./courseStore');
const { ensureAuthenticated } = require('../middleware/auth');

// ── Dashboard (enrolled = ongoing) ─────────────────────────────
router.get('/dashboard', ensureAuthenticated, (req, res) => {
  const courses = getUserCourses(req);
  const enrolled = courses.filter(c => c.status === 'ongoing');
  res.render('dashboard', { courses, enrolled });
});

// ── All Courses page ────────────────────────────────────────────
router.get('/courses', ensureAuthenticated, (req, res) => {
  const courses = getUserCourses(req);
  res.render('all-courses', { courses });
});

// ═══════════════════════════════════════════════════════════════
//  REST API ENDPOINTS
// ═══════════════════════════════════════════════════════════════

// GET /api/courses — return all courses
router.get('/api/courses', ensureAuthenticated, (req, res) => {
  const courses = getUserCourses(req);
  res.json({ success: true, data: courses });
});

// GET /api/course/:id — return single course
router.get('/api/course/:id', ensureAuthenticated, (req, res) => {
  const courses = getUserCourses(req);
  const course = courses.find(c => c.id === req.params.id);
  if (!course) return res.status(404).json({ success: false, message: 'Course not found.' });
  res.json({ success: true, data: course });
});

// POST /api/course — add a new course
router.post('/api/course', ensureAuthenticated, (req, res) => {
  const { title, code, professor, branch, semester, credits, details, status } = req.body;

  if (!title || !code) {
    return res.status(400).json({ success: false, message: 'Title and course code are required.' });
  }

  const courses = getUserCourses(req);
  const newCourse = {
    id: uuidv4(),
    title: title.trim(),
    code: code.trim().toUpperCase(),
    professor: professor?.trim() || '',
    branch: branch?.trim() || '',
    semester: semester?.trim() || '',
    credits: parseInt(credits) || 0,
    details: details?.trim() || '',
    status: ['enroll', 'ongoing', 'completed'].includes(status) ? status : 'enroll'
  };

  courses.push(newCourse);
  saveUserCourses(req, courses);
  res.status(201).json({ success: true, data: newCourse });
});

// PUT /api/course/:id — edit a course
router.put('/api/course/:id', ensureAuthenticated, (req, res) => {
  const courses = getUserCourses(req);
  const idx = courses.findIndex(c => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Course not found.' });

  const { title, code, professor, branch, semester, credits, details, status } = req.body;
  const updated = {
    ...courses[idx],
    title: title?.trim() || courses[idx].title,
    code: code?.trim().toUpperCase() || courses[idx].code,
    professor: professor?.trim() ?? courses[idx].professor,
    branch: branch?.trim() ?? courses[idx].branch,
    semester: semester?.trim() ?? courses[idx].semester,
    credits: credits !== undefined ? parseInt(credits) : courses[idx].credits,
    details: details?.trim() ?? courses[idx].details,
    status: ['enroll', 'ongoing', 'completed'].includes(status) ? status : courses[idx].status
  };

  courses[idx] = updated;
  saveUserCourses(req, courses);
  res.json({ success: true, data: updated });
});

// DELETE /api/course/:id — remove a course
router.delete('/api/course/:id', ensureAuthenticated, (req, res) => {
  const courses = getUserCourses(req);
  const idx = courses.findIndex(c => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Course not found.' });

  const deleted = courses.splice(idx, 1)[0];
  saveUserCourses(req, courses);
  res.json({ success: true, data: deleted });
});

module.exports = router;
