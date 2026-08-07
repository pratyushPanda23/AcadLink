const User = require("../models/User");
const InterviewExperience = require("../models/InterviewExperience");
const Comment = require("../models/Comment");
const Company = require("../models/Company");
const ContributorRequest = require("../models/ContributorRequest");
const ExpressError = require("../utils/ExpressError");

// Soft delete / deactivate user
exports.deactivateUser = async (req, res, next) => {
  const { id } = req.params;

  const user = await User.findById(id);
  if (!user) {
    throw new ExpressError(404, "User not found");
  }

  if (user._id.toString() === req.user._id.toString()) {
    throw new ExpressError(400, "Admin cannot deactivate their own account.");
  }

  user.isActive = false;
  await user.save();

  res.status(200).json({
    success: true,
    message: `User ${user.username} has been deactivated.`,
  });
};

// Soft delete experience
exports.deleteExperience = async (req, res, next) => {
  const { id } = req.params;

  const experience = await InterviewExperience.findById(id);
  if (!experience) {
    throw new ExpressError(404, "Interview experience not found");
  }

  experience.isDeleted = true;
  await experience.save();

  res.status(200).json({
    success: true,
    message: "Interview experience soft-deleted by admin.",
  });
};

// Soft delete comment
exports.deleteComment = async (req, res, next) => {
  const { id } = req.params;

  const comment = await Comment.findById(id);
  if (!comment) {
    throw new ExpressError(404, "Comment not found");
  }

  comment.isDeleted = true;
  comment.content = "[deleted]";
  await comment.save();

  res.status(200).json({
    success: true,
    message: "Comment soft-deleted by admin.",
  });
};

// Update company details (logo, description, FAQs)
exports.updateCompany = async (req, res, next) => {
  const { id } = req.params;
  const { logo, description, faqs } = req.body;

  const company = await Company.findById(id);
  if (!company) {
    throw new ExpressError(404, "Company not found");
  }

  if (logo !== undefined) company.logo = logo;
  if (description !== undefined) company.description = description;
  if (faqs !== undefined) company.faqs = faqs;

  await company.save();

  res.status(200).json({
    success: true,
    message: "Company details updated successfully",
    data: company,
  });
};

// Aggregated Analytics
exports.getAnalytics = async (req, res, next) => {
  // 1. Users by role
  const usersByRole = await User.aggregate([
    {
      $group: {
        _id: "$role",
        count: { $sum: 1 },
      },
    },
  ]);

  // 2. Experiences over time (by Month)
  const experiencesOverTime = await InterviewExperience.aggregate([
    { $match: { isDeleted: { $ne: true } } },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  // 3. Top companies by experience count
  const topCompanies = await InterviewExperience.aggregate([
    { $match: { isDeleted: { $ne: true } } },
    {
      $group: {
        _id: "$company",
        count: { $sum: 1 },
      },
    },
    { $sort: { count: -1 } },
    { $limit: 5 },
  ]);

  // 4. Pending contributor requests count
  const pendingContributorRequestsCount = await ContributorRequest.countDocuments({
    status: "Pending",
  });

  // 5. Total active vs deactivated users
  const activeUsersCount = await User.countDocuments({ isActive: { $ne: false } });
  const deactivatedUsersCount = await User.countDocuments({ isActive: false });

  res.status(200).json({
    success: true,
    data: {
      usersByRole: usersByRole.reduce((acc, curr) => {
        acc[curr._id] = curr.count;
        return acc;
      }, {}),
      experiencesOverTime,
      topCompanies,
      pendingContributorRequestsCount,
      userStatus: {
        active: activeUsersCount,
        deactivated: deactivatedUsersCount,
      },
    },
  });
};
