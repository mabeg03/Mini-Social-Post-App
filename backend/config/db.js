const mongoose = require("mongoose");

let memoryServer = null;

async function connectDB() {
  const uriFromEnv = process.env.MONGODB_URI;

  if (uriFromEnv) {
    await mongoose.connect(uriFromEnv);
    console.log("Connected to MongoDB");
    return;
  }

  const { MongoMemoryServer } = require("mongodb-memory-server");
  memoryServer = await MongoMemoryServer.create();
  const localUri = memoryServer.getUri("socialapp");
  await mongoose.connect(localUri);
  console.log("Connected to local MongoDB (memory server)");
}

module.exports = connectDB;
