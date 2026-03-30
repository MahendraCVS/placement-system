const express = require('express');
const passport = require('passport');

const router = express.Router();

// 🔐 Google login
router.get('/google',
    passport.authenticate('google', { scope: ['profile', 'email'] })
);

// 🔁 Callback
router.get('/google/callback',
    passport.authenticate('google', {
        failureRedirect: 'http://localhost:3000/login?error=invalid_email'
    }),
    (req, res) => {
        res.redirect('http://localhost:3000/dashboard');
    }
);

// 🚪 Logout
router.get('/logout', (req, res) => {
    req.logout(() => {
        res.redirect('http://localhost:3000/login');
    });
});

module.exports = router;

router.get('/google',
    passport.authenticate('google', {
        scope: ['profile', 'email'],
        prompt: 'select_account'  // ✅ ADD THIS
    })
);