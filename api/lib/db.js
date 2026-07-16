const mongoose = require('mongoose');

// Serverless functions can be invoked many times per second; without caching
// the connection, each invocation would open a new MongoDB connection and
// quickly exhaust Atlas's connection limit. This caches the connection across
// warm invocations of the same function instance.
let cached = global._mongooseConn;
if (!cached) {
  cached = global._mongooseConn = { conn: null, promise: null };
}

async function connectDB() {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error('MONGODB_URI is not set in environment variables');

    cached.promise = mongoose.connect(uri, {
      bufferCommands: false,
    }).then((mongooseInstance) => mongooseInstance);
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

module.exports = connectDB;
