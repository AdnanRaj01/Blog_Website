const Post = require("../models/post");
const Comments = require('../models/comments.js');
const User = require('../models/user.js');
const otpGenerator = require("otp-generator");
const transporter = require("../config/mailer");

module.exports.renderSignupForm =  (req, res) => {
    res.render('users/signup');
};

module.exports.signup = async (req, res) => {
    try {
        const { username, email, password } = req.body;
        let newUser = new User({
            username,
            email
        });
        const registeredUser = await User.register(
    newUser,
    password
);
     req.login(registeredUser, (err) => {
     if(err){
        return next(err);
    }
    req.flash(
        "success", "Welcome to Blog App!"
    );
    res.redirect("/blogs");
});
    } catch (e) {
        console.log(e);
        console.log(e.stack);
        req.flash( 'error', e.message );
        res.redirect('/signup');
    }
};

module.exports.renderContactForm = (req, res) => {
 res.render('users/contact');
};

module.exports.renderPrivacytForm = (req,res)=>{
 res.render('users/privacy');
};

module.exports.renderTermForm = (req,res)=>{
 res.render('users/terms');
};

module.exports.renderLoginForm =  (req, res) => {
    res.render('users/login');
};

module.exports.login = async (req, res) => {
    req.flash('success', 'Welcome back!');
    res.redirect('/blogs');
};

module.exports.logout = (req, res) => {
    req.logout((err) => {
        if (err) {
            console.log(err);
        }
        req.flash('success', 'You have logged out successfully!');
        res.redirect('/login');
    });
};

module.exports.renderForgotPasswordForm =  (req, res) => {
    res.render('users/forgot-password');
};

module.exports.forgotpassword = async (req, res) => {
        try{
            let { email } = req.body;
            let user = await User.findOne({ email});
            if(!user){
                req.flash('error','Email not found');
                return res.redirect('/forgot-password');
            }
            const otp = otpGenerator.generate(6, { upperCaseAlphabets: false, lowerCaseAlphabets: false,
                    specialChars: false
                }
            );
            user.otp = otp;
            user.otpExpiry = Date.now() + 300000;
            await user.save();
            await transporter.sendMail({
                from: process.env.EMAIL_USER,
                to: email,
                subject: 'Password Reset OTP',

                html: `
                    <h2>
                        Your OTP Code
                    </h2>

                    <h1>
                        ${otp}
                    </h1>

                    <p>
                        OTP valid for
                        5 minutes
                    </p>
                `
            });
            res.render('users/verify-otp',{ email });
        }catch(err){
            console.log(err);
            res.send(err.message);
        }
};

module.exports.verifyopt = async (req, res) => {
    try{
        let { email, otp } = req.body;
        let user = await User.findOne({ email });
        if(!user){
            req.flash('error', 'User not found');
            return res.redirect('/forgot-password');
        }
        if(user.otp !== otp){
            req.flash('error', 'Invalid OTP');
            return res.redirect('/forgot-password');
        }
        if(Date.now() > user.otpExpiry){
            req.flash('error', 'OTP has expired');
            return res.redirect('/forgot-password');
        }
        res.render('users/reset-password', { email });
    }catch(err){
        console.log(err);
        res.send(err.message);
    }
};

module.exports.resetpassword = async (req, res) => {
    try{
        let { email, password, confirmPassword } = req.body;
        let user = await User.findOne({ email });
        if(!user){
            req.flash('error', 'User not found');
            return res.redirect('/forgot-password');
        }
        if(password !== confirmPassword){
            req.flash('error', 'Passwords do not match');
            return res.redirect('/forgot-password');
        }
        await user.setPassword(password);
        user.otp = undefined;
        user.otpExpiry = undefined;
        await user.save();
        req.flash('success', 'Password reset successfully!');
        res.redirect('/login');
    }catch(err){
        console.log(err);
        res.send(err.message);
    }
};

module.exports.profile = async (req, res) => {

    const posts = await Post.find({
        author: req.user._id
    });

    const totalPosts = posts.length;

    const totalLikes = posts.reduce(
        (sum, post) => sum + post.likes.length,
        0
    );

    const totalComments = posts.reduce(
        (sum, post) => sum + post.comments.length,
        0
    );

    res.render("users/profile", {
        user: req.user,
        totalPosts,
        totalLikes,
        totalComments
    });
};

