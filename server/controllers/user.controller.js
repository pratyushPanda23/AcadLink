const User = require("../models/User");
const ExpressError = require("../utils/ExpressError");
const { uploadToCloudinary } = require("../services/cloudinary.service");

exports.getProfile = async (req, res, next) => {
  // req.user is attached by the requireAuth middleware
  // We can return it directly or re-fetch if we need populated fields later
  return res.status(200).json({
    success: true,
    user: req.user, // passwordHash is already excluded in requireAuth
  });
};

exports.updateProfile = async (req, res, next) => {
  const { username, bio, github, linkedin, portfolio, skills } = req.body;
  const userId = req.user._id;

  // Find the user and update the allowed fields
  // Email, passwordHash, role, branch are explicitly not included here
  const updatedUser = await User.findByIdAndUpdate(
    userId,
    {
      $set: {
        ...(username && { username }),
        ...(bio !== undefined && { bio }),
        ...(github !== undefined && { github }),
        ...(linkedin !== undefined && { linkedin }),
        ...(portfolio !== undefined && { portfolio }),
        ...(skills && { skills }),
      },
    },
    { new: true, runValidators: true }
  ).select("-passwordHash");

  res.status(200).json({
    success: true,
    message: "Profile updated successfully",
    user: updatedUser,
  });
};

exports.updateAvatar = async (req, res, next) => {
  if (!req.file) {
    throw new ExpressError(400, "Please select an avatar image file to upload.");
  }

  const avatarUrl = await uploadToCloudinary(req.file.buffer, {
    folder: "acadlink/avatars",
  });

  const updatedUser = await User.findByIdAndUpdate(
    req.user._id,
    { avatar: avatarUrl },
    { new: true }
  ).select("-passwordHash");

  res.status(200).json({
    success: true,
    message: "Avatar updated successfully",
    avatar: avatarUrl,
    user: updatedUser,
  });
};
