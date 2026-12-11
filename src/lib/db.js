import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { connection: null, promise: null };
}

export default async function connectDB() {
  if (!MONGODB_URI) {
    throw new Error("MONGODB_URI is missing in .env.local");
  }

  if (cached.connection) return cached.connection;

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
    }).then((mongooseInstance) => {
      cached.connection = mongooseInstance;
      return mongooseInstance;
    }).catch((error) => {
      cached.promise = null;
      cached.connection = null;
      throw error;
    });
  }

  cached.connection = await cached.promise;
  return cached.connection;
}