const express = require("express");
const router = express.Router();

const experienceController = require("../controllers/experience.controller");
const { requireAuth, requireRole } = require("../middleware/auth.middleware");
const { isOwnerOrAdmin } = require("../middleware/isOwnerOrAdmin");
const { validateCreateExperience, validateUpdateExperience } = require("../middleware/validation.middleware");
const wrapAsync = require("../utils/wrapAsync");

// Read access for all authenticated users
router.get("/", requireAuth, wrapAsync(experienceController.getExperiences));
router.get("/:id", requireAuth, wrapAsync(experienceController.getExperienceById));

// Create requires contributor or admin role
router.post("/", requireAuth, requireRole("contributor", "admin"), validateCreateExperience, wrapAsync(experienceController.createExperience));

// Update/Delete require owner or admin
router.patch("/:id", requireAuth, isOwnerOrAdmin, validateUpdateExperience, wrapAsync(experienceController.updateExperience));
router.delete("/:id", requireAuth, isOwnerOrAdmin, wrapAsync(experienceController.deleteExperience));

module.exports = router;
