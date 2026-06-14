import mongoose, { Schema } from 'mongoose';

const questionSchema = new Schema(
  {
    id: { type: String, required: true },
    prompt: { type: String, required: true },
    options: { type: [String], required: true },
    correctOption: { type: Number, required: true },
    explanation: { type: String, required: true },
    topic: { type: String, required: true },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' }
  },
  { _id: false }
);

const answerSchema = new Schema(
  {
    questionId: { type: String, required: true },
    selectedOption: { type: Number, default: null },
    markedForReview: { type: Boolean, default: false }
  },
  { _id: false }
);

export interface IExamSession {
  _id: string;
  userId: string;
  questions: Array<{
    id: string;
    prompt: string;
    options: string[];
    correctOption: number;
    explanation: string;
    topic: string;
    difficulty: 'easy' | 'medium' | 'hard';
  }>;
  answers: Array<{ questionId: string; selectedOption: number | null; markedForReview: boolean }>;
  durationSeconds: number;
  startedAt: Date;
  submittedAt?: Date;
  status: 'in_progress' | 'submitted' | 'timed_out';
  score: number;
  totalQuestions: number;
  analytics: {
    attempted: number;
    correct: number;
    incorrect: number;
    unattempted: number;
    markedForReview: number;
    accuracy: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

const examSessionSchema = new Schema<IExamSession>(
  {
    userId: { type: String, required: true, index: true },
    questions: { type: [questionSchema], required: true },
    answers: { type: [answerSchema], default: [] },
    durationSeconds: { type: Number, default: 900 },
    startedAt: { type: Date, required: true },
    submittedAt: Date,
    status: { type: String, enum: ['in_progress', 'submitted', 'timed_out'], default: 'in_progress' },
    score: { type: Number, default: 0 },
    totalQuestions: { type: Number, default: 0 },
    analytics: {
      attempted: { type: Number, default: 0 },
      correct: { type: Number, default: 0 },
      incorrect: { type: Number, default: 0 },
      unattempted: { type: Number, default: 0 },
      markedForReview: { type: Number, default: 0 },
      accuracy: { type: Number, default: 0 }
    }
  },
  { timestamps: true }
);

export const ExamSessionModel =
  mongoose.models.ExamSession || mongoose.model<IExamSession>('ExamSession', examSessionSchema);
