const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const ExpressError = require("../utils/ExpressError");

//REGISTER ROUTE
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

//LOGIN ROUTE
exports.login = async (req, res, next) => {
  const { email, password } = req.body;

  //Check for Authorised user
  const user = await User.findOne({ email });
  if (!user) {
    throw new ExpressError(401, "Invalid email or password");
  }

  if (user.isActive === false) {
    throw new ExpressError(403, "Your account has been deactivated. Please contact support.");
  }

  // Verify password hash
  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    throw new ExpressError(401, "Invalid email or password");
  }

  //  Generate JWT Token
  const token = jwt.sign(
    { userId: user._id, email: user.email, role: user.role },
    process.env.JWT_SECRET, // Keep this hidden in environment variables
    { expiresIn: "1d" }, // Token lifespan
  );

  // Set HTTP-only cookie
  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 24 * 60 * 60 * 1000, // 1 day
  });

  return res.status(200).json({
    success: true,
    message: "Login successful",
    user: {
      _id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
      branch: user.branch,
    }
  });
};

// LOGOUT ROUTE
exports.logout = async (req, res, next) => {
  res.cookie("token", "", {
    httpOnly: true,
    expires: new Date(0),
  });

  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};
