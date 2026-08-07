const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const compression = require("compression");
const pinoHttp = require("pino-http");
const logger = require("./utils/logger");
const rateLimit = require("express-rate-limit");
const mongoose = require("mongoose");

const indexRouter = require("./routes/index.routes");
const authRouter = require("./routes/auth.routes");
const userRouter = require("./routes/user.routes");
const contributorRouter = require("./routes/contributor.routes");
const experienceRouter = require("./routes/experience.routes");
const companyRouter = require("./routes/company.routes");
const commentRouter = require("./routes/comment.routes");
const bookmarkRouter = require("./routes/bookmark.routes");
const searchRouter = require("./routes/search.routes");
const adminRouter = require("./routes/admin.routes");
const ExpressError = require("./utils/ExpressError");
const setupSwagger = require("./config/swagger");

const app = express();

// Set up Swagger API Documentation
setupSwagger(app);

// Security Headers
app.use(helmet());

// Request logging using pino-http
app.use(
  pinoHttp({
    logger,
    autoLogging: process.env.NODE_ENV !== "test",
  })
);

// Response Compression
app.use(compression());

// Request Logging (replaced by pino-http above)

// Body Parsing & Cookies
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Rate Limiting
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: { success: false, message: "Too many requests, please try again later." },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 15, // Stricter limit on auth routes (login/register)
  message: { success: false, message: "Too many login/register attempts. Please try again after 15 minutes." },
});

app.use("/api/", generalLimiter);
app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);

// Health Check Endpoint
app.get("/healthz", (req, res) => {
  const isDbConnected = mongoose.connection.readyState === 1;
  const status = isDbConnected ? 200 : 503;
  res.status(status).json({
    status: isDbConnected ? "ok" : "degraded",
    timestamp: new Date().toISOString(),
    services: {
      database: isDbConnected ? "connected" : "disconnected",
    },
  });
});

// Routes Mounting
app.use("/", indexRouter);
app.use("/api/auth", authRouter);
app.use("/api/users", userRouter);
app.use("/api/contributor-requests", contributorRouter);
app.use("/api/experiences", experienceRouter);
app.use("/api/companies", companyRouter);
app.use("/api/comments", commentRouter);
app.use("/api/bookmarks", bookmarkRouter);
app.use("/api/search", searchRouter);
app.use("/api/admin", adminRouter);

// 404 Route Handler
app.use((req, res, next) => {
  next(new ExpressError(404, "Route not found"));
});

// Centralized Error Handling
app.use((err, req, res, next) => {
  if (err.name === "TokenExpiredError") {
    err = new ExpressError(401, "Session expired. Please log in again.");
  } else if (err.name === "JsonWebTokenError") {
    err = new ExpressError(401, "Invalid token. Please log in again.");
  }

  const { status = 500, message = "Something went wrong" } = err;
  if (status === 500) {
    if (process.env.NODE_ENV !== "test") {
      logger.error(err);
    }
  }

  res.status(status).json({
    success: false,
    message,
  });
});

module.exports = app;
