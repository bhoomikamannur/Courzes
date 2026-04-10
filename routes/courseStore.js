const fs = require('fs');
const path = require('path');

const COURSES_FILE = path.join(__dirname, '../data/courses.json');

// Load seed courses from file
function getSeedCourses() {
  try {
    const raw = fs.readFileSync(COURSES_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

// Get all courses for a user (seed + session-added, minus deleted)
function getUserCourses(req) {
  if (!req.session.courses) {
    // First visit: deep-copy seed data into session
    req.session.courses = getSeedCourses().map(c => ({ ...c }));
  }
  return req.session.courses;
}

function saveUserCourses(req, courses) {
  req.session.courses = courses;
}

module.exports = { getUserCourses, saveUserCourses };
