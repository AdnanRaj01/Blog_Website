const Post = require('./models/post');
const Comment = require('./models/comments');
const User = require('./models/user');
const ExpressError = require("./utils/ExpressError");
const { postSchema } = require("./schema");

module.exports.isCommentOwner = async(req, res, next) => {
const { commentId } = req.params;
const comment = await Comment.findById(commentId);
   if(!comment){
     req.flash('error', 'Comment Not Found'); 
     return res.redirect('/blogs');
}

  if ( !comment.author || comment.author.toString() !== req.user._id.toString()) {
    req.flash('error', 'Access Denied');
    return res.redirect('/blogs');
}

next();

};

module.exports.isPostOwner = async (req,res,next)=>{
    const { id } = req.params;
    const post = await Post.findById(id);
    if(!post){
        req.flash('error', 'Post Not Found');
        return res.redirect('/blogs');
    }

   if (!post.author || post.author.toString() !== req.user._id.toString()) {
    req.flash('error', 'Access Denied');
    return res.redirect('/blogs');
}

    next();
};

module.exports.isLoggedIn = (req, res, next) => {
    if(!req.isAuthenticated()){
        req.session.redirectURL = req.originalUrl;
        req.flash("error", "you must be login to create post");
        return res.redirect("/login")
    }
    next();
};

module.exports.saveRedirectURL = (req, res, next) => {
    if(req.session.redirectURL) {
        res.locals.redirectURL = req.session.redirectURL;
    }
    next();
};

// validateNote Schema Funcation
module.exports.validatePost = (req, res, next) => {
  const { error } = postSchema.validate(req.body);
if (error) {
    let errMsg = error.details.map(el => el.message).join(",");
    throw new ExpressError(400, errMsg);
}
next();
};