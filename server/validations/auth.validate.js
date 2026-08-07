const Joi = require("joi");

module.exports.UserSchema = Joi.object({
  username: Joi.string().trim().min(3).max(30).required(),

  email: Joi.string().trim().lowercase().email().required(),

  password: Joi.string().min(8).max(64).required(),

  branch: Joi.string().valid("CSE", "ECE", "EE", "ME", "CE", "IT").required(),
});

module.exports.LoginSchema = Joi.object({
  email: Joi.string().trim().lowercase().email().required(),

  password: Joi.string().required(),
});
