const express = require("express");
const router = express.Router();

const authController = require("../controllers/auth.controller");
const { validateUser } = require("../middleware/validation.middleware");
const wrapAsync = require("../utils/wrapAsync");

router.post("/register", validateUser, wrapAsync(authController.register));

module.exports = router;
