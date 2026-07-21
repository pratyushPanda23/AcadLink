require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/db");

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    console.log("Database Connected Successfully");

    app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
    });
  })

  .catch((err) => {
    console.error("Database Connection Failed:", err);
  });
