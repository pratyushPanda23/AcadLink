const express = require("express");
const router = express.Router();

const userController = require("../controllers/user.controller");
const { requireAuth } = require("../middleware/auth.middleware");
const { validateUpdateProfile } = require("../middleware/validation.middleware");
const { avatarUpload } = require("../middleware/upload.middleware");
const wrapAsync = require("../utils/wrapAsync");

// All routes here should be protected
router.use(requireAuth);

// GET /api/users/me - Get current user profile
router.get("/me", wrapAsync(userController.getProfile));

// PATCH /api/users/me - Update current user profile
router.patch("/me", validateUpdateProfile, wrapAsync(userController.updateProfile));

// PATCH /api/users/avatar - Upload user avatar
router.patch("/avatar", avatarUpload, wrapAsync(userController.updateAvatar));

module.exports = router;
