import { describe, expect, it } from 'vitest';
import { evaluateAnswers } from '../services/examService.js';

describe('evaluateAnswers', () => {
  it('computes score and analytics for attempted and unattempted MCQs', () => {
    const questions = [
      {
        id: 'q1',
        prompt: 'A',
        options: ['1', '2', '3', '4'],
        correctOption: 0,
        explanation: 'A',
        topic: 'T',
        difficulty: 'easy' as const
      },
      {
        id: 'q2',
        prompt: 'B',
        options: ['1', '2', '3', '4'],
        correctOption: 3,
        explanation: 'B',
        topic: 'T',
        difficulty: 'medium' as const
      }
    ];

    const result = evaluateAnswers(questions, [
      { questionId: 'q1', selectedOption: 0, markedForReview: true },
      { questionId: 'q2', selectedOption: 1, markedForReview: false }
    ]);

    expect(result.score).toBe(1);
    expect(result.analytics.correct).toBe(1);
    expect(result.analytics.incorrect).toBe(1);
    expect(result.analytics.unattempted).toBe(0);
    expect(result.analytics.markedForReview).toBe(1);
    expect(result.analytics.accuracy).toBe(50);
  });
});
