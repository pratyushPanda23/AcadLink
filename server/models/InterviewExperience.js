const mongoose = require("mongoose");

const interviewExperienceSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    role: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["internship", "full-time"],
      required: true,
    },
    branch: {
      type: String,
      enum: ["CSE", "ECE", "EE", "ME", "CE", "IT"],
      required: true,
    },
    batch: {
      type: String,
      required: true,
    },
    cgpa: {
      type: Number,
      required: true,
    },
    interviewMode: {
      type: String,
      enum: ["online", "offline"],
      required: true,
    },
    rounds: {
      type: [String],
      default: [],
    },
    oaQuestions: {
      type: [String],
      default: [],
    },
    technicalQuestions: {
      type: [String],
      default: [],
    },
    hrQuestions: {
      type: [String],
      default: [],
    },
    preparationTips: {
      type: String,
      default: "",
    },
    resources: {
      type: [String],
      default: [],
    },
    tags: {
      type: [String],
      default: [],
      index: true,
    },
    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      required: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Text index for search functionality later
interviewExperienceSchema.index({ company: "text", role: "text", tags: "text", preparationTips: "text" });

const InterviewExperience = mongoose.model("InterviewExperience", interviewExperienceSchema);

module.exports = InterviewExperience;
