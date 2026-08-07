const mongoose = require("mongoose");

const companySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    logo: {
      type: String,
      default: "",
    },
    description: {
      type: String,
      default: "",
    },
    faqs: [
      {
        question: { type: String, required: true },
        answer: { type: String, required: true },
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Pre-save hook to auto-generate slug from name if not present or if name modified
companySchema.pre("validate", function () {
  if (this.isModified("name") || !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");
  }
});

companySchema.statics.findOrCreateCompany = async function (companyName) {
  let company = await this.findOne({ name: { $regex: new RegExp(`^${companyName}$`, "i") } });
  if (!company) {
    company = new this({ name: companyName });
    await company.save();
  }
  return company;
};

const Company = mongoose.model("Company", companySchema);

module.exports = Company;
