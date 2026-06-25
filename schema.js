const Joi = require('joi');

module.exports.postSchema = Joi.object({
 title: Joi.string().required(),

 category: Joi.string()
 .valid("Technology", "Business", "Education", "Sports", "Other")
 .required(),

 content: Joi.string().required()
});