import mongoose from 'mongoose';
import { config } from '../../config';

export async function connectDatabase(customUri?: string): Promise<typeof mongoose> {
  const uri = customUri || config.mongoUri;
  try {
    const conn = await mongoose.connect(uri);
    console.log(`[Database] Connected to MongoDB at ${uri}`);
    return conn;
  } catch (error) {
    console.error('[Database] Connection failed:', error);
    throw error;
  }
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}
