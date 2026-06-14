import { GoogleGenerativeAI } from '@google/generative-ai';
import { config } from '../config.js';
import type { Difficulty, McqQuestion } from '../types/common.js';

const fallbackQuestions: McqQuestion[] = [
  {
    id: 'q1',
    prompt: 'What does JWT stand for?',
    options: ['Java Web Token', 'JSON Web Token', 'JavaScript Web Transport', 'JSON Wrapped Token'],
    correctOption: 1,
    explanation: 'JWT stands for JSON Web Token.',
    topic: 'Authentication',
    difficulty: 'easy'
  },
  {
    id: 'q2',
    prompt: 'Which HTTP status code indicates unauthorized access?',
    options: ['200', '201', '401', '500'],
    correctOption: 2,
    explanation: '401 indicates authentication is required or failed.',
    topic: 'Web',
    difficulty: 'easy'
  },
  {
    id: 'q3',
    prompt: 'Which MongoDB operation is used to update a single document?',
    options: ['findMany', 'updateOne', 'replaceMany', 'aggregate'],
    correctOption: 1,
    explanation: 'updateOne modifies a single matching document.',
    topic: 'MongoDB',
    difficulty: 'medium'
  },
  {
    id: 'q4',
    prompt: 'What is the time complexity of binary search on a sorted list?',
    options: ['O(1)', 'O(n)', 'O(log n)', 'O(n log n)'],
    correctOption: 2,
    explanation: 'Binary search halves the search space each step.',
    topic: 'Algorithms',
    difficulty: 'medium'
  }
];

const toDifficulty = (value: string): Difficulty => {
  if (value === 'easy' || value === 'hard') return value;
  return 'medium';
};

export const generateMcqs = async (topic: string, count = 10): Promise<McqQuestion[]> => {
  const limitedCount = Math.min(Math.max(count, 5), 20);
  if (!config.geminiApiKey) {
    return Array.from({ length: limitedCount }, (_, index) => {
      const template = fallbackQuestions[index % fallbackQuestions.length];
      return { ...template, id: `${template.id}-${index + 1}`, topic: topic || template.topic };
    });
  }

  try {
    const ai = new GoogleGenerativeAI(config.geminiApiKey);
    const model = ai.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `Generate ${limitedCount} MCQs for topic "${topic || 'Computer Science'}" as JSON array. Each item: prompt, options(4), correctOption (0-3), explanation, difficulty(easy|medium|hard).`;
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const parsed = JSON.parse(text.match(/\[[\s\S]*\]/)?.[0] ?? '[]') as Array<{
      prompt: string;
      options: string[];
      correctOption: number;
      explanation: string;
      difficulty: string;
    }>;

    if (!Array.isArray(parsed) || parsed.length === 0) {
      throw new Error('Invalid Gemini response');
    }

    return parsed.slice(0, limitedCount).map((question, index) => ({
      id: `gemini-${index + 1}`,
      prompt: question.prompt,
      options: question.options.slice(0, 4),
      correctOption: Math.min(Math.max(question.correctOption, 0), 3),
      explanation: question.explanation,
      topic: topic || 'General',
      difficulty: toDifficulty(question.difficulty)
    }));
  } catch {
    return Array.from({ length: limitedCount }, (_, index) => {
      const template = fallbackQuestions[index % fallbackQuestions.length];
      return { ...template, id: `${template.id}-${index + 1}`, topic: topic || template.topic };
    });
  }
};
