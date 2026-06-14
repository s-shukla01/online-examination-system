export type Difficulty = 'easy' | 'medium' | 'hard';

export interface McqQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctOption: number;
  explanation: string;
  topic: string;
  difficulty: Difficulty;
}

export interface AnswerPayload {
  questionId: string;
  selectedOption: number | null;
  markedForReview: boolean;
}
