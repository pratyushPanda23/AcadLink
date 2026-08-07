const cloudinary = require("../config/cloudinary");
const ExpressError = require("../utils/ExpressError");

/**
 * Uploads a file buffer to Cloudinary using upload_stream
 * @param {Buffer} fileBuffer - File buffer from multer memoryStorage
 * @param {Object} options - Cloudinary upload options (e.g. folder, resource_type)
 * @returns {Promise<string>} Secure URL of uploaded asset
 */
exports.uploadToCloudinary = (fileBuffer, options = {}) => {
  return new Promise((resolve, reject) => {
    // If Cloudinary credentials are not set (local dev fallback), provide clear error or handle gracefully
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY) {
      return reject(
        new ExpressError(
          500,
          "Cloudinary credentials missing. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in your .env file."
        )
      );
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "acadlink",
        resource_type: "auto",
        ...options,
      },
      (error, result) => {
        if (error) {
          return reject(new ExpressError(500, `Cloudinary upload failed: ${error.message}`));
        }
        resolve(result.secure_url);
      }
    );

    uploadStream.end(fileBuffer);
  });
};
