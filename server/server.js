require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/db");
const logger = require("./utils/logger");

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    logger.info("Database Connected Successfully");

    app.listen(PORT, () => {
      logger.info(`Server listening on port ${PORT}`);
    });
  })

  .catch((err) => {
    logger.error({ err }, "Database Connection Failed");
  });
