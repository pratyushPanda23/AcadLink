const Joi = require("joi");

module.exports.UpdateProfileSchema = Joi.object({
  username: Joi.string().trim().min(3).max(30),
  bio: Joi.string().allow("").max(500),
  github: Joi.string().allow("").uri(),
  linkedin: Joi.string().allow("").uri(),
  portfolio: Joi.string().allow("").uri(),
  skills: Joi.array().items(Joi.string().trim()).max(20),
});
