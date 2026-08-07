const express = require("express");
const router = express.Router();

const contributorController = require("../controllers/contributor.controller");
const { requireAuth, requireRole } = require("../middleware/auth.middleware");
const { validateSubmitRequest, validateReviewRequest } = require("../middleware/validation.middleware");
const { resumeUpload } = require("../middleware/upload.middleware");
const wrapAsync = require("../utils/wrapAsync");

// All routes require authentication
router.use(requireAuth);

// Student routes
router.post("/", requireRole("student"), validateSubmitRequest, wrapAsync(contributorController.submitRequest));
router.get("/me", wrapAsync(contributorController.getMyRequest));
router.patch("/:id/resume", resumeUpload, wrapAsync(contributorController.uploadResume));

// Admin routes
router.get("/", requireRole("admin"), wrapAsync(contributorController.getAllRequests));
router.patch("/:id/approve", requireRole("admin"), wrapAsync(contributorController.approveRequest));
router.patch("/:id/reject", requireRole("admin"), validateReviewRequest, wrapAsync(contributorController.rejectRequest));

module.exports = router;
