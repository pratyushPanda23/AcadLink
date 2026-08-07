const express = require("express");
const router = express.Router();
const adminController = require("../controllers/admin.controller");
const contributorController = require("../controllers/contributor.controller");
const { requireAuth, requireRole } = require("../middleware/auth.middleware");
const { validateReviewRequest } = require("../middleware/validation.middleware");
const wrapAsync = require("../utils/wrapAsync");

// Enforce Auth and Admin role once at the router level
router.use(requireAuth);
router.use(requireRole("admin"));

// Analytics
// @route   GET /api/admin/analytics
router.get("/analytics", wrapAsync(adminController.getAnalytics));

// Deactivation / Soft-Deletes
// @route   DELETE /api/admin/users/:id
router.delete("/users/:id", wrapAsync(adminController.deactivateUser));

// @route   DELETE /api/admin/experiences/:id
router.delete("/experiences/:id", wrapAsync(adminController.deleteExperience));

// @route   DELETE /api/admin/comments/:id
router.delete("/comments/:id", wrapAsync(adminController.deleteComment));

// Company Management
// @route   PATCH /api/admin/companies/:id
router.patch("/companies/:id", wrapAsync(adminController.updateCompany));

// Contributor Request Moderation (centralized under /api/admin)
// @route   GET /api/admin/contributor-requests
router.get("/contributor-requests", wrapAsync(contributorController.getAllRequests));

// @route   PATCH /api/admin/contributor-requests/:id/approve
router.patch("/contributor-requests/:id/approve", wrapAsync(contributorController.approveRequest));

// @route   PATCH /api/admin/contributor-requests/:id/reject
router.patch(
  "/contributor-requests/:id/reject",
  validateReviewRequest,
  wrapAsync(contributorController.rejectRequest)
);

module.exports = router;
