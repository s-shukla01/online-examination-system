import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api';

interface ResultData {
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
}

export const ResultPage = () => {
  const { sessionId = '' } = useParams();
  const [result, setResult] = useState<ResultData | null>(null);

  useEffect(() => {
    api.get(`/exam/result/${sessionId}`).then((response) => setResult(response.data));
  }, [sessionId]);

  if (!result) {
    return <div className="rounded-xl bg-white p-6">Loading result...</div>;
  }

  return (
    <div className="rounded-xl bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-bold">Exam Result</h1>
      <p className="mt-2 text-slate-600">Score: <span className="font-semibold text-indigo-600">{result.score}/{result.totalQuestions}</span></p>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div className="rounded-lg bg-slate-50 p-4">Attempted: <strong>{result.analytics.attempted}</strong></div>
        <div className="rounded-lg bg-slate-50 p-4">Correct: <strong>{result.analytics.correct}</strong></div>
        <div className="rounded-lg bg-slate-50 p-4">Incorrect: <strong>{result.analytics.incorrect}</strong></div>
        <div className="rounded-lg bg-slate-50 p-4">Accuracy: <strong>{result.analytics.accuracy}%</strong></div>
      </div>
    </div>
  );
};
