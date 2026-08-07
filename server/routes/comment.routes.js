const express = require("express");
const router = express.Router();
const commentController = require("../controllers/comment.controller");
const { validateCreateComment, validateUpdateComment } = require("../middleware/validation.middleware");
const { requireAuth } = require("../middleware/auth.middleware");
const wrapAsync = require("../utils/wrapAsync");

// @route   POST /api/comments
// @desc    Create a new comment or reply
// @access  Private
router.post(
  "/",
  requireAuth,
  validateCreateComment,
  wrapAsync(commentController.createComment)
);

// @route   GET /api/comments
// @desc    Get all comments for a target (flat list converted to tree in response)
// @access  Public
router.get(
  "/",
  wrapAsync(commentController.getComments)
);

// @route   PATCH /api/comments/:id
// @desc    Edit a comment
// @access  Private
router.patch(
  "/:id",
  requireAuth,
  validateUpdateComment,
  wrapAsync(commentController.updateComment)
);

// @route   DELETE /api/comments/:id
// @desc    Soft delete a comment
// @access  Private
router.delete(
  "/:id",
  requireAuth,
  wrapAsync(commentController.deleteComment)
);

module.exports = router;
