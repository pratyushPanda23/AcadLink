const express = require("express");
const router = express.Router();
const searchController = require("../controllers/search.controller");
const wrapAsync = require("../utils/wrapAsync");

// @route   GET /api/search
// @desc    Global search across interview experiences with filters, sorting, and pagination
// @access  Public
router.get("/", wrapAsync(searchController.searchExperiences));

module.exports = router;
