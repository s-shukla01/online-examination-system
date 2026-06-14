import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { findUserById, updateUserProfile } from '../services/authService.js';

const updateSchema = z.object({ name: z.string().min(2) });

export const profileRouter = Router();

profileRouter.use(requireAuth);

profileRouter.get('/', async (request, response) => {
  const user = await findUserById(request.user!.userId);
  if (!user) {
    response.status(404).json({ message: 'User not found' });
    return;
  }

  response.json({ id: user._id, name: user.name, email: user.email });
});

profileRouter.put('/', async (request, response) => {
  const payload = updateSchema.safeParse(request.body);
  if (!payload.success) {
    response.status(400).json({ message: 'Invalid input' });
    return;
  }

  const updated = await updateUserProfile(request.user!.userId, payload.data.name);
  if (!updated) {
    response.status(404).json({ message: 'User not found' });
    return;
  }

  response.json({ id: updated._id, name: updated.name, email: updated.email });
});
