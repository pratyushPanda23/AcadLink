const ExpressError = require("../utils/ExpressError");
const { UserSchema, LoginSchema } = require("../validations/auth.validate");
const { UpdateProfileSchema } = require("../validations/user.validate");
const { SubmitRequestSchema, ReviewRequestSchema } = require("../validations/contributor.validate");
const { CreateExperienceSchema, UpdateExperienceSchema } = require("../validations/experience.validate");
const { CreateCommentSchema, UpdateCommentSchema } = require("../validations/comment.validate");
const { CreateBookmarkSchema } = require("../validations/bookmark.validate");

module.exports.validateUser = (req, res, next) => {
  const { error } = UserSchema.validate(req.body);

  if (error) {
    throw new ExpressError(400, error.details[0].message);
  }
  next();
};

module.exports.validateLogin = (req, res, next) => {
  const { error } = LoginSchema.validate(req.body);

  if (error) {
    throw new ExpressError(400, error.details[0].message);
  }
  next();
};

module.exports.validateUpdateProfile = (req, res, next) => {
  const { error } = UpdateProfileSchema.validate(req.body);

  if (error) {
    throw new ExpressError(400, error.details[0].message);
  }
  next();
};

module.exports.validateSubmitRequest = (req, res, next) => {
  const { error } = SubmitRequestSchema.validate(req.body);

  if (error) {
    throw new ExpressError(400, error.details[0].message);
  }
  next();
};

module.exports.validateReviewRequest = (req, res, next) => {
  const { error } = ReviewRequestSchema.validate(req.body);

  if (error) {
    throw new ExpressError(400, error.details[0].message);
  }
  next();
};

module.exports.validateCreateExperience = (req, res, next) => {
  const { error } = CreateExperienceSchema.validate(req.body);

  if (error) {
    throw new ExpressError(400, error.details[0].message);
  }
  next();
};

module.exports.validateUpdateExperience = (req, res, next) => {
  const { error } = UpdateExperienceSchema.validate(req.body);

  if (error) {
    throw new ExpressError(400, error.details[0].message);
  }
  next();
};

module.exports.validateCreateComment = (req, res, next) => {
  const { error } = CreateCommentSchema.validate(req.body);

  if (error) {
    throw new ExpressError(400, error.details[0].message);
  }
  next();
};

module.exports.validateUpdateComment = (req, res, next) => {
  const { error } = UpdateCommentSchema.validate(req.body);

  if (error) {
    throw new ExpressError(400, error.details[0].message);
  }
  next();
};

module.exports.validateCreateBookmark = (req, res, next) => {
  const { error } = CreateBookmarkSchema.validate(req.body);

  if (error) {
    throw new ExpressError(400, error.details[0].message);
  }
  next();
};
