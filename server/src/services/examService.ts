import { randomUUID } from 'node:crypto';
import { isMongoConnected } from '../db.js';
import { ExamSessionModel, type IExamSession } from '../models/ExamSession.js';
import { memoryStore } from '../utils/inMemoryStore.js';
import type { AnswerPayload, McqQuestion } from '../types/common.js';

interface Evaluation {
  score: number;
  analytics: IExamSession['analytics'];
}

export const evaluateAnswers = (questions: McqQuestion[], answers: AnswerPayload[]): Evaluation => {
  const answerMap = new Map(answers.map((item) => [item.questionId, item]));
  let correct = 0;
  let attempted = 0;
  let markedForReview = 0;

  for (const question of questions) {
    const answer = answerMap.get(question.id);
    if (!answer || answer.selectedOption === null || answer.selectedOption === undefined) {
      continue;
    }
    attempted += 1;
    if (answer.markedForReview) markedForReview += 1;
    if (answer.selectedOption === question.correctOption) correct += 1;
  }

  const totalQuestions = questions.length;
  const incorrect = attempted - correct;
  const unattempted = totalQuestions - attempted;

  return {
    score: correct,
    analytics: {
      attempted,
      correct,
      incorrect,
      unattempted,
      markedForReview,
      accuracy: attempted > 0 ? Number(((correct / attempted) * 100).toFixed(2)) : 0
    }
  };
};

export const createExamSession = async (
  userId: string,
  questions: McqQuestion[],
  durationSeconds: number
): Promise<IExamSession> => {
  const session: IExamSession = {
    _id: randomUUID(),
    userId,
    questions,
    answers: [],
    durationSeconds,
    startedAt: new Date(),
    status: 'in_progress',
    score: 0,
    totalQuestions: questions.length,
    analytics: {
      attempted: 0,
      correct: 0,
      incorrect: 0,
      unattempted: questions.length,
      markedForReview: 0,
      accuracy: 0
    },
    createdAt: new Date(),
    updatedAt: new Date()
  };

  if (isMongoConnected()) {
    const created = await ExamSessionModel.create(session);
    return created.toObject() as IExamSession;
  }

  memoryStore.sessions.push(session);
  return session;
};

export const getSessionById = async (sessionId: string): Promise<IExamSession | null> => {
  if (isMongoConnected()) {
    return ExamSessionModel.findById(sessionId).lean<IExamSession>().exec();
  }

  return memoryStore.sessions.find((session) => session._id === sessionId) ?? null;
};

export const submitSession = async (
  session: IExamSession,
  answers: AnswerPayload[],
  status: 'submitted' | 'timed_out'
): Promise<IExamSession> => {
  const { score, analytics } = evaluateAnswers(session.questions, answers);

  if (isMongoConnected()) {
    const updated = await ExamSessionModel.findByIdAndUpdate(
      session._id,
      {
        answers,
        score,
        analytics,
        submittedAt: new Date(),
        status,
        totalQuestions: session.questions.length
      },
      { new: true }
    )
      .lean<IExamSession>()
      .exec();

    return updated as IExamSession;
  }

  const target = memoryStore.sessions.find((entry) => entry._id === session._id);
  if (!target) return session;
  target.answers = answers;
  target.score = score;
  target.analytics = analytics;
  target.submittedAt = new Date();
  target.status = status;
  target.updatedAt = new Date();
  return target;
};

export const getUserDashboard = async (userId: string) => {
  const sessions = isMongoConnected()
    ? await ExamSessionModel.find({ userId, status: { $in: ['submitted', 'timed_out'] } })
        .sort({ createdAt: -1 })
        .lean<IExamSession[]>()
        .exec()
    : memoryStore.sessions
        .filter((session) => session.userId === userId && session.status !== 'in_progress')
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  const totalExams = sessions.length;
  const averageScore =
    totalExams > 0
      ? Number((sessions.reduce((total, item) => total + item.score, 0) / totalExams).toFixed(2))
      : 0;
  const bestScore = sessions.reduce((best, item) => Math.max(best, item.score), 0);

  return {
    totalExams,
    averageScore,
    bestScore,
    recentResults: sessions.slice(0, 5).map((item) => ({
      id: item._id,
      score: item.score,
      total: item.totalQuestions,
      accuracy: item.analytics.accuracy,
      submittedAt: item.submittedAt ?? item.updatedAt
    }))
  };
};
