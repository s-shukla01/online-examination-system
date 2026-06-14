import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';
import { api } from '../api';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

interface DashboardData {
  totalExams: number;
  averageScore: number;
  bestScore: number;
  recentResults: Array<{ id: string; score: number; total: number; accuracy: number }>;
}

export const DashboardPage = () => {
  const navigate = useNavigate();
  const [topic, setTopic] = useState('JavaScript');
  const [data, setData] = useState<DashboardData>({ totalExams: 0, averageScore: 0, bestScore: 0, recentResults: [] });

  useEffect(() => {
    api.get('/exam/dashboard').then((response) => setData(response.data));
  }, []);

  const startExam = async () => {
    const { data: exam } = await api.post('/exam/start', { topic, questionCount: 10, durationSeconds: 900 });
    navigate(`/exam/${exam.sessionId}`, { state: exam });
  };

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Total Exams</p><p className="text-2xl font-bold">{data.totalExams}</p></div>
        <div className="rounded-xl bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Average Score</p><p className="text-2xl font-bold">{data.averageScore}</p></div>
        <div className="rounded-xl bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Best Score</p><p className="text-2xl font-bold">{data.bestScore}</p></div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold">Start New Examination</h2>
          <p className="mt-1 text-sm text-slate-600">Generate dynamic MCQs powered by Gemini AI.</p>
          <div className="mt-4 flex gap-3">
            <input
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2"
              placeholder="Topic"
            />
            <button onClick={startExam} className="rounded-md bg-indigo-600 px-4 py-2 text-white" type="button">Start</button>
          </div>
        </div>

        <div className="rounded-xl bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold">Score Analytics</h2>
          <Bar
            data={{
              labels: data.recentResults.map((_, index) => `Exam ${index + 1}`),
              datasets: [{ label: 'Score', data: data.recentResults.map((item) => item.score), backgroundColor: '#4f46e5' }]
            }}
            options={{ responsive: true, maintainAspectRatio: false }}
            height={220}
          />
        </div>
      </section>
    </div>
  );
};
