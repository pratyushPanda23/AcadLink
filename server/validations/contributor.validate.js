const Joi = require("joi");

module.exports.SubmitRequestSchema = Joi.object({
  reason: Joi.string().trim().min(10).max(1000).required(),
  achievements: Joi.string().allow("").max(2000),
  linkedin: Joi.string().uri().allow(""),
  github: Joi.string().uri().allow(""),
  resume: Joi.string().uri().allow(""), // Assuming Cloudinary URL eventually
}).unknown(false);

module.exports.ReviewRequestSchema = Joi.object({
  remarks: Joi.string().trim().min(5).max(1000).required(),
}).unknown(false);
