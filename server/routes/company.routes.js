const express = require("express");
const router = express.Router();
const companyController = require("../controllers/company.controller");
const wrapAsync = require("../utils/wrapAsync");

// @route   GET /api/companies
// @desc    Get all companies (paginated)
// @access  Public
router.get("/", wrapAsync(companyController.getCompanies));

// @route   GET /api/companies/:slug
// @desc    Get single company by slug along with aggregated stats and experiences
// @access  Public
router.get("/:slug", wrapAsync(companyController.getCompanyBySlug));

module.exports = router;
