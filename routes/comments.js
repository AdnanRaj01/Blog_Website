const express = require('express');
const router = express.Router({ mergeParams: true });
const wrapAsync = require("../utils/wrapAsync");
const ExpressError = require("../utils/ExpressError");
const Comment = require('../models/comments.js');
const Post = require('../models/post');
const { isCommentOwner , isLoggedIn, isPostOwner, validatePost } = require("../middleware.js");

const commentController = require("../controllers/comments.js");

// Comment Routes
router.post('/blogs/:id/comments', isLoggedIn, wrapAsync(commentController.createComment));

// Delete Comment Route
router.delete('/blogs/:id/comments/:commentId', isLoggedIn, isCommentOwner, wrapAsync(commentController.destroyComment));

module.exports = router;