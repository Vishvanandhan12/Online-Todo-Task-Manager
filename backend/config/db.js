const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');
const env = require('./env');

let memoryServer = null;

/**
 * Connect to MongoDB via MONGO_URI or an embedded MongoDB instance when USE_IN_MEMORY_DB=true.
 */
async function connectDB(overrideUri) {
  let uri = overrideUri || env.mongoUri;

  if (!overrideUri && env.useInMemoryDb) {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    const dbPath = path.resolve(__dirname, '..', '.mongodb-data');
    if (!fs.existsSync(dbPath)) {
      fs.mkdirSync(dbPath, { recursive: true });
    }
    memoryServer = await MongoMemoryServer.create({
      instance: {
        dbPath,
        storageEngine: 'wiredTiger',
      },
    });
    uri = memoryServer.getUri('online_todo_app');
    console.log(`[DB] Started local persistent MongoDB instance at ${dbPath}`);
  }

  mongoose.set('strictQuery', true);

  const conn = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 8000,
  });

  if (env.nodeEnv !== 'test') {
    console.log(`[DB] MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  }

  return conn;
}

/**
 * Gracefully close MongoDB connection and embedded server if active.
 */
async function disconnectDB() {
  await mongoose.connection.close();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connectDB, disconnectDB };
