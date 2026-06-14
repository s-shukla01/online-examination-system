export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Question {
  id: string;
  prompt: string;
  options: string[];
  difficulty: 'easy' | 'medium' | 'hard';
  topic: string;
}

export interface Answer {
  questionId: string;
  selectedOption: number | null;
  markedForReview: boolean;
}
