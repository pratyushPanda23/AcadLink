const InterviewExperience = require("../models/InterviewExperience");
const ExpressError = require("../utils/ExpressError");

exports.createExperience = async (req, res, next) => {
  const newExperience = new InterviewExperience({
    ...req.body, // Validated by Joi
    author: req.user._id,
  });

  // Auto-create company if it doesn't exist
  const Company = require("../models/Company");
  await Company.findOrCreateCompany(newExperience.company);

  await newExperience.save();

  res.status(201).json({
    success: true,
    message: "Interview experience created successfully",
    data: newExperience,
  });
};

exports.getExperiences = async (req, res, next) => {
  // Simple pagination logic (more complex querying in Search Module later)
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const rawLimit = parseInt(req.query.limit, 10) || 10;
  const limit = Math.min(Math.max(rawLimit, 1), 50);
  const skip = (page - 1) * limit;

  const experiences = await InterviewExperience.find({ isDeleted: { $ne: true } })
    .populate("author", "username branch avatar")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await InterviewExperience.countDocuments({ isDeleted: { $ne: true } });

  res.status(200).json({
    success: true,
    data: experiences,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  });
};

exports.getExperienceById = async (req, res, next) => {
  const { id } = req.params;
  
  const experience = await InterviewExperience.findOne({ _id: id, isDeleted: { $ne: true } }).populate("author", "username branch avatar");
  
  if (!experience) {
    throw new ExpressError(404, "Interview Experience not found");
  }

  res.status(200).json({
    success: true,
    data: experience,
  });
};

exports.updateExperience = async (req, res, next) => {
  // req.experience is already fetched and checked by isOwnerOrAdmin middleware
  const experience = req.experience;

  Object.keys(req.body).forEach((key) => {
    experience[key] = req.body[key];
  });

  if (req.body.company) {
    const Company = require("../models/Company");
    await Company.findOrCreateCompany(req.body.company);
  }

  await experience.save();

  res.status(200).json({
    success: true,
    message: "Interview experience updated successfully",
    data: experience,
  });
};

exports.deleteExperience = async (req, res, next) => {
  // req.experience is already fetched and checked by isOwnerOrAdmin middleware
  const experience = req.experience;

  await experience.deleteOne();

  res.status(200).json({
    success: true,
    message: "Interview experience deleted successfully",
  });
};
