const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const indexRouter = require("./routes/index.routes");
const authRouter = require("./routes/auth.routes");
const ExpressError = require("./utils/ExpressError");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/", indexRouter);

app.use("/api/auth", authRouter);

app.use((req, res, next) => {
  next(new ExpressError(404, "Route not found"));
});

app.use((err, req, res, next) => {
  const { status = 500, message = "Something went wrong" } = err;

  res.status(status).json({
    success: false,
    message,
  });
});

module.exports = app;
