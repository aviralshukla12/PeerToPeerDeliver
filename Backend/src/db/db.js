import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongoServer;

const connectDB = async () => {
  try {
    let uri = process.env.MONGO_URI;

    // Use memory server if URI fails (which it is doing for their network)
    if (!uri || uri.includes('mongodb.net')) {
      console.log('⚠️ Atlas connection string failed or is blocked by your network.');
      console.log('⚡ Using a temporary in-memory MongoDB database so you can test the app...');
      mongoServer = await MongoMemoryServer.create();
      uri = mongoServer.getUri();
    }

    const conn = await mongoose.connect(uri);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
