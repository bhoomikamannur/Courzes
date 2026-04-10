const LocalStrategy = require('passport-local').Strategy;
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const bcrypt = require('bcryptjs');
const { getUsers, saveUsers } = require('../routes/userStore');
const { v4: uuidv4 } = require('uuid');

module.exports = function(passport) {

  // ── Local Strategy ──────────────────────────────────────────
  passport.use(new LocalStrategy(
    { usernameField: 'username' },
    async (username, password, done) => {
      try {
        const users = getUsers();
        const user = users.find(u => u.username === username);
        if (!user) return done(null, false, { message: 'No account found with that username.' });

        const match = await bcrypt.compare(password, user.password);
        if (!match) return done(null, false, { message: 'Incorrect password.' });

        return done(null, user);
      } catch (err) {
        return done(err);
      }
    }
  ));

  // ── Google OAuth Strategy ───────────────────────────────────
  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    passport.use(new GoogleStrategy({
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL || '/auth/google/callback'
    }, async (accessToken, refreshToken, profile, done) => {
      try {
        const users = getUsers();
        let user = users.find(u => u.googleId === profile.id);

        if (!user) {
          // Create new user from Google profile
          user = {
            id: uuidv4(),
            googleId: profile.id,
            username: profile.displayName.replace(/\s+/g, '').toLowerCase(),
            email: profile.emails[0].value,
            displayName: profile.displayName,
            avatar: profile.photos[0]?.value || null,
            branch: '',
            semester: '',
            registerNumber: '',
            password: null,
            createdAt: new Date().toISOString()
          };
          users.push(user);
          saveUsers(users);
        }

        return done(null, user);
      } catch (err) {
        return done(err);
      }
    }));
  }

  // ── Serialization ───────────────────────────────────────────
  passport.serializeUser((user, done) => done(null, user.id));

  passport.deserializeUser((id, done) => {
    const users = getUsers();
    const user = users.find(u => u.id === id);
    done(null, user || false);
  });
};
