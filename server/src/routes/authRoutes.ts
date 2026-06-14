import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { findUserByEmail, registerUser, signAuthToken } from '../services/authService.js';

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.email(),
  password: z.string().min(6)
});

const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(6)
});

export const authRouter = Router();

authRouter.post('/register', async (request, response) => {
  const payload = registerSchema.safeParse(request.body);
  if (!payload.success) {
    response.status(400).json({ message: 'Invalid input' });
    return;
  }

  const { name, email, password } = payload.data;
  const existingUser = await findUserByEmail(email);
  if (existingUser) {
    response.status(409).json({ message: 'Email already registered' });
    return;
  }

  const user = await registerUser(name, email, password);
  const token = signAuthToken(user);

  response.status(201).json({
    token,
    user: { id: user._id, name: user.name, email: user.email }
  });
});

authRouter.post('/login', async (request, response) => {
  const payload = loginSchema.safeParse(request.body);
  if (!payload.success) {
    response.status(400).json({ message: 'Invalid input' });
    return;
  }

  const { email, password } = payload.data;
  const user = await findUserByEmail(email);
  if (!user) {
    response.status(401).json({ message: 'Invalid credentials' });
    return;
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    response.status(401).json({ message: 'Invalid credentials' });
    return;
  }

  const token = signAuthToken(user);

  response.json({
    token,
    user: { id: user._id, name: user.name, email: user.email }
  });
});
