const Post = require("../models/post.js");
const Comment = require("../models/comments.js");
const ExpressError = require("../utils/ExpressError");
const mongoose = require("mongoose");
const sanitizeHtml = require("sanitize-html");

module.exports.FilterPost = async (req, res) => {
    const { search } = req.query;
    let filter = {};
    if (search) {
        filter.title = {
            $regex: search,
            $options: 'i'
        };
    }
    const page = req.query.page || 1;
    const result = await Post.paginate(
        filter,
        {
            page,
            limit: 5,
            populate: 'author',
            sort: { createdAt: -1 }
        }
    );
    res.render('blogs/index', {
            posts: result.docs,
            totalPages: result.totalPages,
            currentPage: result.page,
            search
        }
    );
};

module.exports.categoryPosts = async (req, res) => {

    const { category } = req.params;

    const posts = await Post.find({
        category
    })
    .populate("author")
    .sort({
        createdAt: -1
    });

    res.render(
        "blogs/category",
        {
            posts,
            category
        }
    );
};

module.exports.ProfilePage = async(req,res)=>{
    const posts = await Post.find({ author:req.user._id }).sort({createdAt:-1});
    res.render('profile', {
            user:req.user,
            posts
        }
    );
};

module.exports.LikeBlogPost = async (req, res) => {
    const post = await Post.findById(req.params.id);
    if(!post){ 
        req.flash('error','Post Not Found');
    return res.redirect('/blogs');
}
    const alreadyLiked = post.likes.some( id => id.equals(req.user._id));
    if(alreadyLiked){
        post.likes.pull(req.user._id);
    }else{
        post.likes.push(req.user._id);
    }
    await post.save();
    res.redirect(`/blogs/${post._id}`);
};

module.exports.renderNewForm = (req, res) => {
    res.render('blogs/new');
};

module.exports.createPost = async (req, res) => {
        try {
            let { title, category, content } = req.body;
            content = sanitizeHtml(content);
            const post = new Post({title, category, content, author: req.user._id});
            if (req.file) {
                post.image = '/uploads/' + req.file.filename;
            }
            await post.save();
            req.flash('success', 'Blog Created');
            res.redirect('/blogs');
        } catch (err) {
            console.log(err);
            res.send(err.message);
        }
    };

    module.exports.myPost = async (req, res) => {
    const posts = await Post.find({
        author: req.user._id
    })
    .populate('author')
    .sort({ createdAt: -1 });

    res.render('blogs/myblogs', {
        posts
    });

};

module.exports.showPost = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
           req.flash('error', 'Invalid Post ID');
           return res.redirect('/blogs');
}
        const post = await Post.findById(id).populate('author').populate({
            path: 'comments',
            populate: { path: 'author' }
        });
         if(!post){
         req.flash('error','Post Not Found');
                return res.redirect('/blogs');
    }
        res.render('blogs/show', { post });
    } catch (err) {
        console.log(err);
        res.send(err.message);
    }
};

module.exports.editPost = async (req, res) => {
    try {
        const { id } = req.params;
        const post = await Post.findById(id);
         if(!post){
            req.flash('error','Post Not Found');
            return res.redirect('/blogs');
        }
        res.render('blogs/edit', { post });
    } catch (err) {
        console.log(err);
        res.send(err.message);
    }
};

module.exports.updatePost = async(req,res)=>{
    try{
        const { id } = req.params;
        let { title, category, content } = req.body;
        content = sanitizeHtml(content);
        const updateData = {title, category, content };
        if(req.file){
            updateData.image ='/uploads/' + req.file.filename;
        }
       const post = await Post.findByIdAndUpdate(
    id,
    updateData,
    {
        runValidators: true,
        returnDocument: 'after'
    }
);
        req.flash('success', 'Blog Updated');
         if(!post){
            req.flash('error', 'Post Not Found');
            return res.redirect('/blogs');
        }
        res.redirect(`/blogs/${post._id}`);
     } catch(err){
        console.log(err);
        res.send(err.message);
    }
};

module.exports.destroyPost = async (req, res) => {
    try {
        const { id } = req.params;
        const post = await Post.findById(id);
    if (!post) {
        req.flash('error', 'Post Not Found');
        return res.redirect('/blogs');
 }
      await Comment.deleteMany({
           _id: { $in: post.comments }
});
       await Post.findByIdAndDelete(id);
          req.flash('success','Blog Deleted');
        res.redirect('/blogs');
    } catch (err) {
        console.log(err);
        res.send(err.message);
    }
};