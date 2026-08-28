import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { MongoMemoryReplSet } from 'mongodb-memory-server';

dotenv.config();

let mongoServer: MongoMemoryReplSet | null = null;

export const connectDB = async (): Promise<boolean> => {
  const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sojourn_shield';
  
  try {
    mongoose.set('strictQuery', true);
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 3000 // Quick timeout to check if Mongo is alive
    });
    console.log('🛡️  MongoDB connected successfully');
    return true;
  } catch (error: any) {
    console.warn('⚠️  MongoDB connection failed. Falling back to Mock Memory Storage for this session.');
    console.warn(`Reason: ${error.message}`);
    
    try {
      console.log('Starting in-memory MongoDB Replica Set...');
      mongoServer = await MongoMemoryReplSet.create({
        replSet: { name: 'rs0', count: 1 }
      });
      const inMemoryURI = mongoServer.getUri();
      console.log(`In-memory MongoDB Replica Set started at: ${inMemoryURI}`);
      await mongoose.connect(inMemoryURI);
      console.log('🛡️  MongoDB (In-Memory Replica Set) connected successfully');
      return true;
    } catch (memError: any) {
      console.error(`CRITICAL: Failed to start/connect to in-memory MongoDB Replica Set: ${memError.message}`);
      return false;
    }
  }
};
