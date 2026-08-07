const InterviewExperience = require("../models/InterviewExperience");


exports.searchExperiences = async (req, res, next) => {
  const { q, company, tags, branch, difficulty, contributor, sort } = req.query;

  // 1. Pagination & Limit capping
  const MAX_LIMIT = 50;
  let rawLimit = parseInt(req.query.limit, 10) || 10;
  if (rawLimit < 1) rawLimit = 10;
  const limit = Math.min(rawLimit, MAX_LIMIT); // Silently cap at 50

  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const skip = (page - 1) * limit;

  // 2. Build $match filter query dynamically
  const filter = { isDeleted: { $ne: true } };

  if (q && q.trim() !== "") {
    filter.$text = { $search: q.trim() };
  }

  if (company && company.trim() !== "") {
    filter.company = { $regex: new RegExp(`^${company.trim()}$`, "i") };
  }

  if (tags) {
    const tagList = Array.isArray(tags)
      ? tags
      : tags.split(",").map((t) => t.trim()).filter(Boolean);
    if (tagList.length > 0) {
      filter.tags = { $in: tagList };
    }
  }

  if (branch && branch.trim() !== "") {
    filter.branch = branch.trim();
  }

  if (difficulty && difficulty.trim() !== "") {
    filter.difficulty = difficulty.trim();
  }

  if (contributor && contributor.trim() !== "") {
    filter.author = contributor.trim();
  }

  // 3. Whitelisted Sorting logic
  let sortOption = { createdAt: -1 }; // Default: newest

  if (sort === "oldest") {
    sortOption = { createdAt: 1 };
  } else if (sort === "relevance" && q) {
    sortOption = { score: { $meta: "textScore" } };
  } else if (sort === "newest") {
    sortOption = { createdAt: -1 };
  }

  // 4. Execution with projection if searching relevance
  let dbQuery = InterviewExperience.find(filter);

  if (q && sort === "relevance") {
    dbQuery = dbQuery.select({ score: { $meta: "textScore" } });
  }

  const experiences = await dbQuery
    .populate("author", "username branch avatar")
    .sort(sortOption)
    .skip(skip)
    .limit(limit);

  const total = await InterviewExperience.countDocuments(filter);

  res.status(200).json({
    success: true,
    data: experiences,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  });
};
