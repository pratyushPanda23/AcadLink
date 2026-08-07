const express = require("express");
const router = express.Router();
const bookmarkController = require("../controllers/bookmark.controller");
const { validateCreateBookmark } = require("../middleware/validation.middleware");
const { requireAuth } = require("../middleware/auth.middleware");
const wrapAsync = require("../utils/wrapAsync");

// All bookmark endpoints require authentication
router.use(requireAuth);

// @route   POST /api/bookmarks
// @desc    Create a new bookmark
// @access  Private
router.post(
  "/",
  validateCreateBookmark,
  wrapAsync(bookmarkController.createBookmark)
);

// @route   GET /api/bookmarks/me
// @desc    Get user's bookmarks (paginated, optional targetType filter)
// @access  Private
router.get(
  "/me",
  wrapAsync(bookmarkController.getMyBookmarks)
);

// @route   DELETE /api/bookmarks/:id
// @desc    Remove a bookmark
// @access  Private
router.delete(
  "/:id",
  wrapAsync(bookmarkController.deleteBookmark)
);

module.exports = router;
