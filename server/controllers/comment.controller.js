const Comment = require("../models/Comment");
const ExpressError = require("../utils/ExpressError");

exports.createComment = async (req, res, next) => {
  const { content, targetType, targetId, parentComment } = req.body; // Validated by Joi

  if (parentComment) {
    const parent = await Comment.findById(parentComment);
    if (!parent) {
      throw new ExpressError(404, "Parent comment not found");
    }
    if (parent.targetType !== targetType || parent.targetId.toString() !== targetId.toString()) {
      throw new ExpressError(400, "Parent comment must belong to the same target");
    }
  }

  const newComment = new Comment({
    content,
    targetType,
    targetId,
    parentComment: parentComment || null,
    author: req.user._id,
  });

  await newComment.save();
  await newComment.populate("author", "username avatar");

  res.status(201).json({
    success: true,
    message: "Comment posted successfully",
    data: newComment,
  });
};

exports.getComments = async (req, res, next) => {
  const { targetType, targetId } = req.query;

  if (!targetType || !targetId) {
    throw new ExpressError(400, "targetType and targetId are required in query params");
  }

  // Fetch flat list
  const comments = await Comment.find({ targetType, targetId })
    .populate("author", "username avatar")
    .sort({ createdAt: 1 })
    .lean(); // Lean for faster building of tree in memory

  // Build nested tree
  const commentMap = {};
  const rootComments = [];

  comments.forEach(comment => {
    // If it's deleted, blank the content before sending
    if (comment.isDeleted) {
      comment.content = "[deleted]";
    }
    comment.replies = [];
    commentMap[comment._id.toString()] = comment;
  });

  comments.forEach(comment => {
    if (comment.parentComment) {
      const parent = commentMap[comment.parentComment.toString()];
      if (parent) {
        parent.replies.push(comment);
      } else {
        // Fallback if parent is missing for some reason
        rootComments.push(comment);
      }
    } else {
      rootComments.push(comment);
    }
  });

  res.status(200).json({
    success: true,
    data: rootComments,
  });
};

exports.updateComment = async (req, res, next) => {
  const { id } = req.params;
  const { content } = req.body;

  const comment = await Comment.findById(id);
  if (!comment) {
    throw new ExpressError(404, "Comment not found");
  }
  
  if (comment.isDeleted) {
    throw new ExpressError(400, "Cannot edit a deleted comment");
  }

  // Author only
  if (req.user._id.toString() !== comment.author.toString()) {
    throw new ExpressError(403, "Forbidden. Only the author can edit this comment.");
  }

  comment.content = content;
  await comment.save();

  res.status(200).json({
    success: true,
    message: "Comment updated successfully",
    data: comment,
  });
};

exports.deleteComment = async (req, res, next) => {
  const { id } = req.params;

  const comment = await Comment.findById(id);
  if (!comment) {
    throw new ExpressError(404, "Comment not found");
  }

  if (comment.isDeleted) {
    throw new ExpressError(400, "Comment is already deleted");
  }

  // Author or admin
  if (req.user.role !== "admin" && req.user._id.toString() !== comment.author.toString()) {
    throw new ExpressError(403, "Forbidden. You do not have permission to delete this comment.");
  }

  // Soft delete
  comment.isDeleted = true;
  comment.content = "[deleted]"; // Optionally replace content here too
  await comment.save();

  res.status(200).json({
    success: true,
    message: "Comment deleted successfully",
  });
};
