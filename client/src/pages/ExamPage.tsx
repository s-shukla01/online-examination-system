import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import type { Answer, Question } from '../types';

interface ExamState {
  sessionId: string;
  durationSeconds: number;
  questions: Question[];
}

export const ExamPage = () => {
  const { sessionId = '' } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const initialState = location.state as ExamState | undefined;

  const [activeSessionId, setActiveSessionId] = useState(initialState?.sessionId ?? sessionId);
  const [questions, setQuestions] = useState<Question[]>(initialState?.questions ?? []);
  const [duration, setDuration] = useState(initialState?.durationSeconds ?? 900);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateAnswer = (questionId: string, selectedOption: number | null, markedForReview?: boolean) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: {
        questionId,
        selectedOption,
        markedForReview: markedForReview ?? prev[questionId]?.markedForReview ?? false
      }
    }));
  };

  const submitExam = useCallback(async (timedOut = false) => {
    if (isSubmitting || questions.length === 0) return;
    setIsSubmitting(true);

    const payload = {
      sessionId: activeSessionId,
      timedOut,
      answers: questions.map((question) => ({
        questionId: question.id,
        selectedOption: answers[question.id]?.selectedOption ?? null,
        markedForReview: answers[question.id]?.markedForReview ?? false
      }))
    };

    const { data } = await api.post('/exam/submit', payload);
    navigate(`/result/${data._id ?? activeSessionId}`);
  }, [activeSessionId, answers, isSubmitting, navigate, questions]);

  useEffect(() => {
    if (questions.length > 0) return;
    api.post('/exam/start', { topic: 'General Aptitude', questionCount: 10, durationSeconds: 900 }).then((response) => {
      setQuestions(response.data.questions);
      setDuration(response.data.durationSeconds);
      setActiveSessionId(response.data.sessionId);
    });
  }, [questions.length]);

  useEffect(() => {
    const interval = setInterval(() => {
      setDuration((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          submitExam(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [submitExam]);

  const current = questions[currentQuestion];

  const answeredCount = useMemo(
    () => Object.values(answers).filter((answer) => answer.selectedOption !== null).length,
    [answers]
  );

  if (!current) {
    return <div className="rounded-xl bg-white p-6">Loading exam...</div>;
  }

  const remainingMinutes = String(Math.floor(duration / 60)).padStart(2, '0');
  const remainingSeconds = String(duration % 60).padStart(2, '0');

  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-semibold">Question {currentQuestion + 1} of {questions.length}</p>
          <p className="rounded bg-rose-100 px-3 py-1 text-sm font-semibold text-rose-700">Time Left: {remainingMinutes}:{remainingSeconds}</p>
          <p className="text-sm text-slate-600">Answered: {answeredCount}/{questions.length}</p>
        </div>
      </div>

      <div className="rounded-xl bg-white p-6 shadow-sm">
        <p className="mb-5 text-lg font-medium">{current.prompt}</p>
        <div className="space-y-3">
          {current.options.map((option, index) => (
            <button
              key={option}
              className={`w-full rounded-md border px-4 py-3 text-left ${answers[current.id]?.selectedOption === index ? 'border-indigo-500 bg-indigo-50' : 'border-slate-300'}`}
              onClick={() => updateAnswer(current.id, index)}
              type="button"
            >
              {option}
            </button>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            className="rounded-md border border-slate-300 px-4 py-2"
            onClick={() => updateAnswer(current.id, answers[current.id]?.selectedOption ?? null, !answers[current.id]?.markedForReview)}
          >
            {answers[current.id]?.markedForReview ? 'Unmark Review' : 'Mark for Review'}
          </button>
          <button type="button" className="rounded-md border border-slate-300 px-4 py-2" onClick={() => setCurrentQuestion((q) => Math.max(q - 1, 0))}>Previous</button>
          <button type="button" className="rounded-md border border-slate-300 px-4 py-2" onClick={() => setCurrentQuestion((q) => Math.min(q + 1, questions.length - 1))}>Next</button>
          <button type="button" className="ml-auto rounded-md bg-indigo-600 px-4 py-2 text-white" onClick={() => submitExam(false)}>Submit Exam</button>
        </div>
      </div>
    </div>
  );
};
