const express = require('express');
const router = express.Router();
const passport = require('passport');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { getUsers, saveUsers } = require('./userStore');
const { ensureAuthenticated, ensureGuest } = require('../middleware/auth');

// ── Splash / Root ───────────────────────────────────────────────
router.get('/', (req, res) => {
  if (req.isAuthenticated()) return res.redirect('/dashboard');
  res.render('index');
});

// ── Sign Up ─────────────────────────────────────────────────────
router.get('/signup', ensureGuest, (req, res) => {
  res.render('signup', { errors: [], formData: {} });
});

router.post('/signup', ensureGuest, async (req, res) => {
  const { username, email, password, password2, branch, semester, registerNumber } = req.body;
  const errors = [];

  if (!username || !email || !password || !password2 || !branch || !semester || !registerNumber) {
    errors.push('All fields are required.');
  }
  if (password !== password2) errors.push('Passwords do not match.');
  if (password && password.length < 6) errors.push('Password must be at least 6 characters.');

  const users = getUsers();
  if (users.find(u => u.username === username)) errors.push('Username already taken.');
  if (users.find(u => u.email === email)) errors.push('Email already registered.');

  if (errors.length > 0) {
    return res.render('signup', { errors, formData: req.body });
  }

  const hashed = await bcrypt.hash(password, 10);
  const newUser = {
    id: uuidv4(),
    username,
    email,
    password: hashed,
    displayName: username,
    avatar: null,
    branch,
    semester,
    registerNumber,
    googleId: null,
    createdAt: new Date().toISOString()
  };

  users.push(newUser);
  saveUsers(users);

  req.flash('success', 'Account created! Please log in.');
  res.redirect('/login');
});

// ── Login ───────────────────────────────────────────────────────
router.get('/login', ensureGuest, (req, res) => {
  res.render('login');
});

router.post('/login', ensureGuest, (req, res, next) => {
  passport.authenticate('local', {
    successRedirect: '/dashboard',
    failureRedirect: '/login',
    failureFlash: true
  })(req, res, next);
});

// ── Google OAuth ────────────────────────────────────────────────
router.get('/auth/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

router.get('/auth/google/callback',
  passport.authenticate('google', {
    successRedirect: '/dashboard',
    failureRedirect: '/login',
    failureFlash: true
  })
);

// ── Logout ──────────────────────────────────────────────────────
router.get('/logout', ensureAuthenticated, (req, res, next) => {
  req.logout(err => {
    if (err) return next(err);
    req.session.destroy(() => {
      res.redirect('/');
    });
  });
});

// ── Profile ─────────────────────────────────────────────────────
router.get('/profile', ensureAuthenticated, (req, res) => {
  res.render('profile', { user: req.user });
});

router.post('/profile', ensureAuthenticated, async (req, res) => {
  const { displayName, branch, semester, registerNumber } = req.body;
  const users = getUsers();
  const idx = users.findIndex(u => u.id === req.user.id);
  if (idx === -1) return res.redirect('/profile');

  users[idx].displayName = displayName || users[idx].displayName;
  users[idx].branch = branch || users[idx].branch;
  users[idx].semester = semester || users[idx].semester;
  users[idx].registerNumber = registerNumber || users[idx].registerNumber;

  saveUsers(users);
  req.flash('success', 'Profile updated.');
  res.redirect('/profile');
});

router.post('/profile/password', ensureAuthenticated, async (req, res) => {
  const { currentPassword, newPassword, newPassword2 } = req.body;
  if (!req.user.password) {
    req.flash('error', 'Google accounts cannot change password here.');
    return res.redirect('/profile');
  }
  if (newPassword !== newPassword2) {
    req.flash('error', 'New passwords do not match.');
    return res.redirect('/profile');
  }
  const match = await bcrypt.compare(currentPassword, req.user.password);
  if (!match) {
    req.flash('error', 'Current password is incorrect.');
    return res.redirect('/profile');
  }
  const users = getUsers();
  const idx = users.findIndex(u => u.id === req.user.id);
  users[idx].password = await bcrypt.hash(newPassword, 10);
  saveUsers(users);
  req.flash('success', 'Password updated.');
  res.redirect('/profile');
});

module.exports = router;
