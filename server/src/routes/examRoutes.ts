import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import {
  createExamSession,
  getSessionById,
  getUserDashboard,
  submitSession
} from '../services/examService.js';
import { generateMcqs } from '../services/geminiService.js';

const startSchema = z.object({
  topic: z.string().trim().optional(),
  questionCount: z.number().int().min(5).max(20).optional(),
  durationSeconds: z.number().int().min(300).max(7200).optional()
});

const submitSchema = z.object({
  sessionId: z.string().min(1),
  answers: z.array(
    z.object({
      questionId: z.string(),
      selectedOption: z.number().int().min(0).max(3).nullable(),
      markedForReview: z.boolean().default(false)
    })
  ),
  timedOut: z.boolean().optional()
});

export const examRouter = Router();

examRouter.use(requireAuth);

examRouter.get('/dashboard', async (request, response) => {
  const dashboard = await getUserDashboard(request.user!.userId);
  response.json(dashboard);
});

examRouter.post('/start', async (request, response) => {
  const payload = startSchema.safeParse(request.body ?? {});
  if (!payload.success) {
    response.status(400).json({ message: 'Invalid input' });
    return;
  }

  const { topic = 'General Aptitude', questionCount = 10, durationSeconds = 900 } = payload.data;
  const questions = await generateMcqs(topic, questionCount);
  const session = await createExamSession(request.user!.userId, questions, durationSeconds);

  response.status(201).json({
    sessionId: session._id,
    topic,
    durationSeconds,
    questions: questions.map((question) => ({
      id: question.id,
      prompt: question.prompt,
      options: question.options,
      difficulty: question.difficulty,
      topic: question.topic
    }))
  });
});

examRouter.post('/submit', async (request, response) => {
  const payload = submitSchema.safeParse(request.body);
  if (!payload.success) {
    response.status(400).json({ message: 'Invalid input' });
    return;
  }

  const session = await getSessionById(payload.data.sessionId);
  if (!session || session.userId !== request.user!.userId) {
    response.status(404).json({ message: 'Session not found' });
    return;
  }

  if (session.status !== 'in_progress') {
    response.json(session);
    return;
  }

  const updated = await submitSession(
    session,
    payload.data.answers,
    payload.data.timedOut ? 'timed_out' : 'submitted'
  );

  response.json(updated);
});

examRouter.get('/result/:sessionId', async (request, response) => {
  const session = await getSessionById(request.params.sessionId);
  if (!session || session.userId !== request.user!.userId) {
    response.status(404).json({ message: 'Session not found' });
    return;
  }

  response.json({
    id: session._id,
    score: session.score,
    totalQuestions: session.totalQuestions,
    analytics: session.analytics,
    answers: session.answers,
    questions: session.questions.map((question) => ({
      id: question.id,
      prompt: question.prompt,
      options: question.options,
      correctOption: question.correctOption,
      explanation: question.explanation
    }))
  });
});
