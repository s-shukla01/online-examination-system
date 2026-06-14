import { Link, Outlet } from 'react-router-dom';
import { BookOpenCheck, UserCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Layout = () => {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link to="/dashboard" className="flex items-center gap-2 text-xl font-semibold text-indigo-600">
            <BookOpenCheck className="h-6 w-6" />
            Online Examination System
          </Link>
          <nav className="flex items-center gap-4">
            <Link to="/dashboard" className="text-sm font-medium text-slate-600 hover:text-indigo-600">Dashboard</Link>
            <Link to="/profile" className="text-sm font-medium text-slate-600 hover:text-indigo-600">Profile</Link>
            <span className="hidden items-center gap-1 text-sm text-slate-500 md:inline-flex">
              <UserCircle2 className="h-4 w-4" />
              {user?.name}
            </span>
            <button
              onClick={logout}
              className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-700"
              type="button"
            >
              Logout
            </button>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
};
