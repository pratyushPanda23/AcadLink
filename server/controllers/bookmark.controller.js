const Bookmark = require("../models/Bookmark");
const ExpressError = require("../utils/ExpressError");

exports.createBookmark = async (req, res, next) => {
  const { targetType, targetId } = req.body;

  try {
    const bookmark = new Bookmark({
      user: req.user._id,
      targetType,
      targetId,
    });

    await bookmark.save();

    res.status(201).json({
      success: true,
      message: "Bookmark added successfully",
      data: bookmark,
    });
  } catch (err) {
    if (err.code === 11000) {
      throw new ExpressError(409, "Item is already bookmarked");
    }
    throw err;
  }
};

exports.deleteBookmark = async (req, res, next) => {
  const { id } = req.params;

  const bookmark = await Bookmark.findById(id);
  if (!bookmark) {
    throw new ExpressError(404, "Bookmark not found");
  }

  if (bookmark.user.toString() !== req.user._id.toString()) {
    throw new ExpressError(403, "Forbidden. You can only delete your own bookmarks.");
  }

  await bookmark.deleteOne();

  res.status(200).json({
    success: true,
    message: "Bookmark removed successfully",
  });
};

exports.getMyBookmarks = async (req, res, next) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const rawLimit = parseInt(req.query.limit, 10) || 10;
  const limit = Math.min(Math.max(rawLimit, 1), 50);
  const skip = (page - 1) * limit;

  const query = { user: req.user._id };
  if (req.query.targetType) {
    query.targetType = req.query.targetType;
  }

  const bookmarks = await Bookmark.find(query)
    .populate("targetId")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Bookmark.countDocuments(query);

  res.status(200).json({
    success: true,
    data: bookmarks,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  });
};
