import dotenv from 'dotenv'; 
dotenv.config();

import mongoose from 'mongoose';
import app from './app';
import config from './config';

const PORT = config.port;

mongoose
  .connect(config.mongoUri)
  .then(() => {
    console.log('Successfully connected to local MongoDB.');
    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error. Please make sure MongoDB is running.', err);
    process.exit(1);
  });