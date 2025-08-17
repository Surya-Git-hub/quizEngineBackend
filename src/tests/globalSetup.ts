import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config(); // This now runs BEFORE anything else.

export default async function globalSetup() {
  // It's important to start the in-memory database server globally once.
  const instance = await MongoMemoryServer.create();
  const uri = instance.getUri();
  
  // The global object is a place to share data across test suites.
  (global as any).__MONGOINSTANCE = instance;
  process.env.MONGO_URI = uri; // Use this for the test connection.

  // Optional: Connect mongoose here if you want a single connection for all tests
  // await mongoose.connect(uri);
}