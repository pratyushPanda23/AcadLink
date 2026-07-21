const mongoose = require("mongoose");

async function connect() {
  await mongoose.connect(process.env.MONGO_URL);
  const Connection = mongoose.connection;
  // console.log(Connection.readyState);
}

module.exports = connect;
