const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    passwordHash: {
      type: String,
      required: true,
    },

    branch: {
      type: String,
      enum: ["CSE", "ECE", "EE", "ME", "CE", "IT"],
      required: true,
    },

    role: {
      type: String,
      enum: ["student", "contributor", "admin"],
      default: "student",
    },

    avatar: {
      type: String,
      default: "",
    },

    bio: {
      type: String,
      maxLength: 500,
      default: "",
    },

    skills: {
      type: [String],
      default: [],
    },

    github: {
      type: String,
      default: "",
    },

    linkedin: {
      type: String,
      default: "",
    },

    portfolio: {
      type: String,
      default: "",
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

const User = mongoose.model("User", userSchema);

module.exports = User;
