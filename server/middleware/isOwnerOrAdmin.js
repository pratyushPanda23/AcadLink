const InterviewExperience = require("../models/InterviewExperience");
const ExpressError = require("../utils/ExpressError");
const wrapAsync = require("../utils/wrapAsync");

exports.isOwnerOrAdmin = wrapAsync(async (req, res, next) => {
  const { id } = req.params;

  const experience = await InterviewExperience.findById(id);
  if (!experience) {
    throw new ExpressError(404, "Interview Experience not found");
  }

  // Check if user is admin OR the author of the experience
  if (req.user.role === "admin" || req.user._id.toString() === experience.author.toString()) {
    // Attach to request so controller doesn't have to fetch it again
    req.experience = experience;
    return next();
  }

  throw new ExpressError(403, "Forbidden. You do not have permission to perform this action.");
});
