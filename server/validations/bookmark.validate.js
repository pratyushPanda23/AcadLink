const Joi = require("joi");

module.exports.CreateBookmarkSchema = Joi.object({
  targetType: Joi.string().valid("InterviewExperience", "Company", "Resource").required(),
  targetId: Joi.string().regex(/^[0-9a-fA-F]{24}$/).required(),
}).unknown(false);
