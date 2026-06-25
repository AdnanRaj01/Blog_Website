const upload = require("../cloud/multer");
const express = require('express');
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync");
const User = require('../models/user');
const Post = require('../models/post');
const ExpressError = require("../utils/ExpressError");
const { isLoggedIn, isPostOwner, isCommentOwner, validatePost} = require("../middleware");
const sanitizeHtml = require("sanitize-html");
// const mongoose = require("mongoose");
const Comment = require("../models/comments");

const postController = require("../controllers/posts");

// Category Filter Post Route
router.route('/blogs')
.get(isLoggedIn, wrapAsync(postController.FilterPost))
.post( isLoggedIn, upload.single('image'), wrapAsync(postController.createPost));

// Profile Page Route
router.get('/users/profile', isLoggedIn, wrapAsync(postController.ProfilePage));

// Category Route
router.get("/blogs/category/:category",isLoggedIn,wrapAsync(
        postController.categoryPosts
    )
);

// Like Blog Post Route
router.post('/blogs/:id/like', isLoggedIn, wrapAsync(postController.LikeBlogPost));

// Index Route
// New Blog Routes
router.get('/blogs/new', isLoggedIn, postController.renderNewForm);

// My Blog Route
router.get('/my-blogs', isLoggedIn, wrapAsync(postController.myPost));

// Edit Post Blog Routes
router.get('/blogs/:id/edit', isLoggedIn,  isPostOwner, wrapAsync(postController.editPost));

// Single Show Blog Route && // Update Post Blog Route && // Delete Post Blog Route
router.route('/blogs/:id')
.get(isLoggedIn, wrapAsync(postController.showPost))
.put(isLoggedIn, isPostOwner, upload.single('image'), wrapAsync(postController.updatePost))
.delete(isLoggedIn, isPostOwner, postController.destroyPost);


module.exports = router;