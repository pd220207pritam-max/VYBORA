import mongoose from 'mongoose';

let memoryServer = null;

export const connectDB = async () => {
  const useMemory = process.env.USE_MEMORY_DB === 'true';
  const uri = process.env.MONGODB_URI;

  if (!useMemory && uri) {
    try {
      const conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 4000,
      });
      console.log(`MongoDB connected: ${conn.connection.host}`);
      return { mode: 'external', uri };
    } catch (err) {
      if (process.env.NODE_ENV === 'production') {
        throw err;
      }
      console.warn(
        `Could not connect to MONGODB_URI (${err.message}). Falling back to in-memory MongoDB for local development.`
      );
    }
  }

  // Fallback for zero-config local preview using mongodb-memory-server
  const { MongoMemoryServer } = await import('mongodb-memory-server');
  memoryServer = await MongoMemoryServer.create();
  const memUri = memoryServer.getUri();
  const conn = await mongoose.connect(memUri);
  console.log(`In-memory MongoDB started: ${conn.connection.host}`);
  return { mode: 'memory', uri: memUri };
};

export const disconnectDB = async () => {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
};
