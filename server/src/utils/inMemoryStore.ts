import { randomUUID } from 'node:crypto';
import type { IExamSession } from '../models/ExamSession.js';
import type { IUser } from '../models/User.js';

const users: IUser[] = [];
const sessions: IExamSession[] = [];

export const memoryStore = {
  users,
  sessions,
  newId: () => randomUUID()
};
