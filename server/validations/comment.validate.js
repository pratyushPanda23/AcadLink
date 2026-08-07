const Joi = require("joi");

module.exports.CreateCommentSchema = Joi.object({
  content: Joi.string().trim().max(1000).required(),
  targetType: Joi.string().valid("InterviewExperience", "Company", "Resource").required(),
  targetId: Joi.string().regex(/^[0-9a-fA-F]{24}$/).required(), // Validating ObjectId
  parentComment: Joi.string().regex(/^[0-9a-fA-F]{24}$/).optional().allow(null),
}).unknown(false);

module.exports.UpdateCommentSchema = Joi.object({
  content: Joi.string().trim().max(1000).required(),
}).unknown(false);
