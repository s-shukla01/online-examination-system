import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: Number(process.env.PORT ?? 5000),
  mongoUri: process.env.MONGODB_URI ?? '',
  jwtSecret: process.env.JWT_SECRET ?? 'development_secret_change_me',
  jwtExpiry: process.env.JWT_EXPIRY ?? '2h',
  geminiApiKey: process.env.GEMINI_API_KEY ?? ''
};
