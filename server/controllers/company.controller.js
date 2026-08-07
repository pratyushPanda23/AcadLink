const Company = require("../models/Company");
const InterviewExperience = require("../models/InterviewExperience");
const ExpressError = require("../utils/ExpressError");

exports.getCompanies = async (req, res, next) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const rawLimit = parseInt(req.query.limit, 10) || 10;
  const limit = Math.min(Math.max(rawLimit, 1), 50);
  const skip = (page - 1) * limit;

  const companies = await Company.find()
    .sort({ name: 1 })
    .skip(skip)
    .limit(limit);

  const total = await Company.countDocuments();

  res.status(200).json({
    success: true,
    data: companies,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  });
};

exports.getCompanyBySlug = async (req, res, next) => {
  const { slug } = req.params;
  
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const rawLimit = parseInt(req.query.limit, 10) || 10;
  const limit = Math.min(Math.max(rawLimit, 1), 50);
  const skip = (page - 1) * limit;

  const company = await Company.findOne({ slug });
  if (!company) {
    throw new ExpressError(404, "Company not found");
  }

  // Aggregation for stats
  const statsAggregation = await InterviewExperience.aggregate([
    { $match: { company: company.name } },
    {
      $group: {
        _id: null,
        count: { $sum: 1 },
        avgRounds: { $avg: { $size: { $ifNull: ["$rounds", []] } } },
        easyCount: {
          $sum: { $cond: [{ $eq: ["$difficulty", "easy"] }, 1, 0] }
        },
        mediumCount: {
          $sum: { $cond: [{ $eq: ["$difficulty", "medium"] }, 1, 0] }
        },
        hardCount: {
          $sum: { $cond: [{ $eq: ["$difficulty", "hard"] }, 1, 0] }
        }
      }
    }
  ]);

  let stats = {
    count: 0,
    avgRounds: 0,
    difficultyBreakdown: { easy: 0, medium: 0, hard: 0 }
  };

  if (statsAggregation.length > 0) {
    const agg = statsAggregation[0];
    stats = {
      count: agg.count,
      avgRounds: Math.round(agg.avgRounds * 10) / 10, // round to 1 decimal place
      difficultyBreakdown: {
        easy: agg.easyCount,
        medium: agg.mediumCount,
        hard: agg.hardCount
      }
    };
  }

  // Paginated experiences for the company
  const experiences = await InterviewExperience.find({ company: company.name })
    .populate("author", "username branch avatar")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  res.status(200).json({
    success: true,
    data: {
      company: {
        _id: company._id,
        name: company.name,
        slug: company.slug,
        logo: company.logo,
        description: company.description,
        faqs: company.faqs,
      },
      stats,
      experiences,
      pagination: {
        page,
        limit,
        total: stats.count,
        totalPages: Math.ceil(stats.count / limit)
      }
    },
  });
};
