const ExpressError = require("../utils/ExpressError");
const { UserSchema } = require("../validations/auth.validate");

module.exports.validateUser = (req, res, next) => {
  const { error } = UserSchema.validate(req.body);

  if (error) {
    throw new ExpressError(400, error.details[0].message);
  }
  next();
};
