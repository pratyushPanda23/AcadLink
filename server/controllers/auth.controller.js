const express = require("express");
const bcrypt = require("bcrypt");
const User = require("../models/User");
const ExpressError = require("../utils/ExpressError");

exports.register = async (req, res, next) => {
  const { username, email, password, branch } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ExpressError(400, "User already exists");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const newUser = new User({
    username,
    email,
    passwordHash: hashedPassword,
    branch,
  });
  await newUser.save();

  res.status(201).json({
    success: true,
    message: "User registered successfully",
  });
};

exports.login = (req, res) => {};
