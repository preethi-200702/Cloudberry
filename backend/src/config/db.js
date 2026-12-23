import mongoose from 'mongoose';

/**
 * Connects to MongoDB Atlas using Mongoose.
 * Returns true if connected, or false if the connection fails gracefully.
 */
export async function connectDB() {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    console.error(
      'Database connection skipped: MONGODB_URI is not defined in environment variables.'
    );
    return false;
  }

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });

    console.log(`MongoDB connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    console.error(
      'Please check MONGODB_URI in backend/.env and ensure your IP is allowed in MongoDB Atlas.'
    );
    return false;
  }
}

mongoose.connection.on('error', (error) => {
  console.error(`MongoDB runtime error: ${error.message}`);
});

mongoose.connection.on('disconnected', () => {
  console.warn('MongoDB disconnected.');
});
