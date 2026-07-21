const express = require("express");
const router = express.Router();

router.get("/", (req, res) => {
  console.log("its working");
  res.send("Hey the app is working");
});

module.exports = router;
