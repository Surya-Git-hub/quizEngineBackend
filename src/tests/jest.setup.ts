import mongoose from 'mongoose';

// Connect to the in-memory database server
beforeAll(async () => {
  // The URI is set by globalSetup.ts
  await mongoose.connect(process.env.MONGO_URI!); 
});

// Clear the database between each test
beforeEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    const collection = collections[key];
    await collection.deleteMany({});
  }
});

// Disconnect from Mongoose after each test file
afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});