const mongoose = require('mongoose');
const mongoosePaginate = require('mongoose-paginate-v2');

const postSchema = new mongoose.Schema(
{
    title:{
        type:String,
        required:true
    },

    image:String,

    category: {

    type:String,

    enum:[
        'Technology',
        'Business',
        'Education',
        'Sports',
        'Other'
    ]
},

    content:{
        type:String,
        required:true
    },

    author:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'User'
    },

    comments:[
        {
            type:mongoose.Schema.Types.ObjectId,
            ref:'Comment'
        }
    ],
    likes:[
   {
    type:mongoose.Schema.Types.ObjectId,
    ref:'User'
   }
],
},
  {
    timestamps:true
  }
);

postSchema.plugin(mongoosePaginate);

module.exports = mongoose.model('Post', postSchema);