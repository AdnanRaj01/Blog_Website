const Post = require("../models/post");
const Comment = require("../models/comments");
const ExpressError = require("../utils/ExpressError");

module.exports.createComment = async (req, res) => {
    const post = await Post.findById(req.params.id);
    if (!post) {
        req.flash('error', 'Post Not Found');
        return res.redirect('/blogs');
    }
   const text = req.body.text?.trim();
    if (!text) {
        req.flash('error', 'Comment cannot be empty');
        return res.redirect(`/blogs/${req.params.id}`);
    }
    const comment = new Comment({
        text: text,
        author: req.user._id
    });
    await comment.save();
    post.comments.push(comment._id);
    await post.save();
    req.flash('success', 'Comment Added');
    res.redirect(`/blogs/${req.params.id}`);
};

module.exports.destroyComment = async(req,res)=>{
     const { id, commentId } = req.params;
          await Comment.findByIdAndDelete( commentId );
          await Post.findByIdAndUpdate( id, {
                  $pull:{ comments:commentId }
      });
          req.flash('success','Comment Deleted');
            res.redirect(`/blogs/${id}`);
};