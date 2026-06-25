const express = require('express');
const router = express.Router();
const User = require("../models/user.js");
const wrapAsync = require('../utils/wrapAsync.js');
const passport = require('passport');
const otpGenerator = require('otp-generator');
const methodOverride = require('method-override');
const { saveRedirectURL } = require('../middleware.js');
const transporter = require("../config/mailer");

const userControllers = require("../controllers/users.js");

// Home Route
router.get('/', (req, res) => {
    res.redirect('users/login');
});

// Signup Routes
router.route('/signup')
.get(userControllers.renderSignupForm)
.post( wrapAsync(userControllers.signup));

// Login Routes
router.route('/login')
.get(userControllers.renderLoginForm)
.post(passport.authenticate('local', {
    failureRedirect: '/login',
    failureFlash: true
}), userControllers.login);

// Contact Route
router.get('/contact', userControllers.renderContactForm);

// Privacy Route
router.get('/privacy', userControllers.renderPrivacytForm);

// Terms Route
router.get('/terms', userControllers.renderTermForm);

// Logout Route
router.get('/logout', userControllers.logout);

// Profile Route
router.get("/profile", userControllers.profile);

// Forgot Password Routes
router.route('/forgot-password')
.get(userControllers.renderForgotPasswordForm)
.post(wrapAsync(userControllers.forgotpassword));

// Verify OTP Route
router.post('/verify-otp', wrapAsync(userControllers.verifyopt));

// Reset Password Route
router.post('/reset-password', wrapAsync(userControllers.resetpassword));

module.exports = router;
