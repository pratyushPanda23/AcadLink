const Joi = require("joi");

const experienceBaseSchema = {
  company: Joi.string().trim().required(),
  role: Joi.string().trim().required(),
  type: Joi.string().valid("internship", "full-time").required(),
  branch: Joi.string().valid("CSE", "ECE", "EE", "ME", "CE", "IT").required(),
  batch: Joi.string().required(),
  cgpa: Joi.number().min(0).max(10).required(),
  interviewMode: Joi.string().valid("online", "offline").required(),
  rounds: Joi.array().items(Joi.string()).default([]),
  oaQuestions: Joi.array().items(Joi.string()).default([]),
  technicalQuestions: Joi.array().items(Joi.string()).default([]),
  hrQuestions: Joi.array().items(Joi.string()).default([]),
  preparationTips: Joi.string().allow("").default(""),
  resources: Joi.array().items(Joi.string()).default([]),
  tags: Joi.array().items(Joi.string()).default([]),
  difficulty: Joi.string().valid("easy", "medium", "hard").required(),
};

module.exports.CreateExperienceSchema = Joi.object(experienceBaseSchema).unknown(false);

// For PATCH, all fields are optional
const patchSchema = {};
for (const key in experienceBaseSchema) {
  patchSchema[key] = experienceBaseSchema[key].optional();
}

module.exports.UpdateExperienceSchema = Joi.object(patchSchema).min(1).unknown(false);
