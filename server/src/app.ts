import cors from 'cors';
import express from 'express';
import { authRouter } from './routes/authRoutes.js';
import { examRouter } from './routes/examRoutes.js';
import { profileRouter } from './routes/profileRoutes.js';

export const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' });
});

app.use('/api/auth', authRouter);
app.use('/api/profile', profileRouter);
app.use('/api/exam', examRouter);
