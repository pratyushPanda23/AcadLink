const multer = require("multer");
const ExpressError = require("../utils/ExpressError");

const storage = multer.memoryStorage();

/**
 * Note on Security: MIME-header trust alone (file.mimetype) can be spoofed by malicious clients.
 * Magic-byte / buffer header verification is a recommended Module 10 / security hardening candidate.
 */

// Helper to catch Multer errors (e.g. LIMIT_FILE_SIZE) and return clean 400 ExpressErrors
const handleMulterUpload = (uploadMiddleware) => {
  return (req, res, next) => {
    uploadMiddleware(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
          return next(new ExpressError(400, "File size limit exceeded."));
        }
        return next(new ExpressError(400, `File upload error: ${err.message}`));
      } else if (err) {
        return next(err);
      }
      next();
    });
  };
};

// 1. Avatar upload: image MIME only, <= 2MB
const avatarMulter = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedMimes = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new ExpressError(400, "Invalid image format. Allowed formats: JPEG, PNG, WEBP."));
    }
  },
}).single("avatar");

// 2. Resume upload: PDF only, <= 5MB
const resumeMulter = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new ExpressError(400, "Invalid file format. Only PDF files are allowed for resumes."));
    }
  },
}).single("resume");

// 3. Attachment upload: PDF only, <= 10MB
const attachmentMulter = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new ExpressError(400, "Invalid file format. Only PDF files are allowed for attachments."));
    }
  },
}).single("attachment");

exports.avatarUpload = handleMulterUpload(avatarMulter);
exports.resumeUpload = handleMulterUpload(resumeMulter);
exports.attachmentUpload = handleMulterUpload(attachmentMulter);
