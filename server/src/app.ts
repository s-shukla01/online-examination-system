import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import { authRouter } from './routes/authRoutes.js';
import { examRouter } from './routes/examRoutes.js';
import { profileRouter } from './routes/profileRoutes.js';

export const app = express();

app.use(cors());
app.use(express.json());

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many auth attempts. Please try again later.' }
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests. Please try again later.' }
});

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' });
});

app.use('/api/auth', authLimiter, authRouter);
app.use('/api/profile', apiLimiter, profileRouter);
app.use('/api/exam', apiLimiter, examRouter);
