// src/config/index.ts

const config = {
  port: process.env.PORT || 3000,
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/quizdb-default',
  jwtSecret: process.env.JWT_SECRET || 'default_secret_key',
  adminSecret: process.env.ADMIN_SECRET,
};

export default config;