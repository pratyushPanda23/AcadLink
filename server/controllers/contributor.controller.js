const ContributorRequest = require("../models/ContributorRequest");
const User = require("../models/User");
const ExpressError = require("../utils/ExpressError");
const { uploadToCloudinary } = require("../services/cloudinary.service");

exports.submitRequest = async (req, res, next) => {
  const { reason, achievements, linkedin, github, resume } = req.body;
  const userId = req.user._id;

  // Prevent duplicate pending requests
  const existingPending = await ContributorRequest.findOne({
    user: userId,
    status: "Pending",
  });

  if (existingPending) {
    throw new ExpressError(409, "You already have a pending contributor request.");
  }

  const newRequest = new ContributorRequest({
    user: userId,
    reason,
    achievements,
    linkedin,
    github,
    resume,
  });

  await newRequest.save();

  res.status(201).json({
    success: true,
    message: "Contributor request submitted successfully",
    data: newRequest,
  });
};

exports.getAllRequests = async (req, res, next) => {
  // Can filter by status if provided in query, e.g. ?status=Pending
  const filter = {};
  if (req.query.status) {
    filter.status = req.query.status;
  }

  const requests = await ContributorRequest.find(filter)
    .populate("user", "username email branch")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: requests,
  });
};

exports.getMyRequest = async (req, res, next) => {
  const request = await ContributorRequest.findOne({ user: req.user._id }).sort({ createdAt: -1 });
  
  if (!request) {
    throw new ExpressError(404, "No contributor request found for this user.");
  }

  res.status(200).json({
    success: true,
    data: request,
  });
};

exports.approveRequest = async (req, res, next) => {
  const { id } = req.params;

  const request = await ContributorRequest.findById(id);
  if (!request) {
    throw new ExpressError(404, "Request not found");
  }

  if (request.status !== "Pending") {
    throw new ExpressError(400, `Cannot approve a request that is already ${request.status}`);
  }

  request.status = "Approved";
  request.reviewedBy = req.user._id;
  request.reviewedAt = Date.now();
  
  // Update User role
  await User.findByIdAndUpdate(request.user, { role: "contributor" });
  await request.save();

  res.status(200).json({
    success: true,
    message: "Request approved and user role updated to contributor",
    data: request,
  });
};

exports.rejectRequest = async (req, res, next) => {
  const { id } = req.params;
  const { remarks } = req.body; // Verified by Joi schema to be required

  const request = await ContributorRequest.findById(id);
  if (!request) {
    throw new ExpressError(404, "Request not found");
  }

  if (request.status !== "Pending") {
    throw new ExpressError(400, `Cannot reject a request that is already ${request.status}`);
  }

  request.status = "Rejected";
  request.remarks = remarks;
  request.reviewedBy = req.user._id;
  request.reviewedAt = Date.now();

  await request.save();

  res.status(200).json({
    success: true,
    message: "Request rejected",
    data: request,
  });
};

exports.uploadResume = async (req, res, next) => {
  const { id } = req.params;

  const request = await ContributorRequest.findById(id);
  if (!request) {
    throw new ExpressError(404, "Contributor request not found.");
  }

  if (request.user.toString() !== req.user._id.toString()) {
    throw new ExpressError(403, "Forbidden. You can only update your own contributor request.");
  }

  if (!req.file) {
    throw new ExpressError(400, "Please select a PDF resume file to upload.");
  }

  const resumeUrl = await uploadToCloudinary(req.file.buffer, {
    folder: "acadlink/resumes",
  });

  request.resume = resumeUrl;
  await request.save();

  res.status(200).json({
    success: true,
    message: "Resume uploaded successfully",
    resume: resumeUrl,
    data: request,
  });
};
