
import React, { useEffect, useState, Suspense } from 'react';
import { HashRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { Layout } from './components/Layout';
import { db } from './services/db';
import { Task } from './types';
import { Cpu, AlertTriangle, RefreshCw, Loader2 } from 'lucide-react';

// --- Eager Load Core Pages for Instant Navigation ---
import { Dashboard } from './pages/Dashboard';
import { TasksList, TaskDetail } from './pages/Tasks';
import { ProjectsList, ProjectDetail } from './pages/Projects';
import { Calendar, EventDetail } from './pages/Calendar';
import { BoardsList } from './pages/Boards';
import { Search } from './pages/Search';
import { Settings } from './pages/Settings';

// --- Lazy Load Heavy or Infrequent Pages ---
const Onboarding = React.lazy(() => import('./pages/Onboarding').then(module => ({ default: module.Onboarding })));
const BoardDetail = React.lazy(() => import('./pages/BoardDetail').then(module => ({ default: module.BoardDetail })));
const AIHub = React.lazy(() => import('./pages/AIHub').then(module => ({ default: module.AIHub })));

// Custom hook for checking reminders
const useReminders = () => {
  useEffect(() => {
    const checkReminders = async () => {
      if (Notification.permission !== 'granted') return;

      const tasks = await db.getAll<Task>('tasks');
      const now = Date.now();

      tasks.forEach(async (t) => {
        if (t.completed || !t.dueDate || t.reminderOffset === undefined || t.reminderFired) return;

        const triggerTime = t.dueDate - t.reminderOffset;
        
        if (now >= triggerTime && now - triggerTime < 900000) {
          new Notification(`Reminder: ${t.title}`, {
            body: t.description || 'This task is due soon.',
            icon: 'https://lucide.dev/icons/atom.svg'
          });
          await db.add('tasks', { ...t, reminderFired: true });
        }
      });
    };

    const interval = setInterval(checkReminders, 60000);
    checkReminders(); 

    return () => clearInterval(interval);
  }, []);
};

const LoadingFallback = () => (
    <div className="flex items-center justify-center h-full w-full min-h-[50vh] text-primary-600">
        <Loader2 size={40} className="animate-spin" />
    </div>
);

const AppContent = () => {
  const [loading, setLoading] = useState(true);
  const [initError, setInitError] = useState<string | null>(null);
  const [onboarded, setOnboarded] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useReminders();

  useEffect(() => {
    const initApp = async () => {
      // Small delay to ensure DB is ready and prevent flash
      const minLoadTime = new Promise(resolve => setTimeout(resolve, 500));
      
      const dbCheck = async () => {
          try {
            const settings = await db.getSettings();
            
            // Apply theme from DB to keep UI consistent
            if (settings.theme === 'dark') {
                document.documentElement.classList.add('dark');
            } else {
                document.documentElement.classList.remove('dark');
            }

            if (settings.onboardingComplete) {
              setOnboarded(true);
            } else {
               if (!location.pathname.startsWith('/onboarding')) {
                 navigate('/onboarding/1');
               }
            }
          } catch (e: any) {
            console.error("DB Init error", e);
            setInitError(e.message || "Failed to load database");
          }
      };

      await Promise.all([dbCheck(), minLoadTime]);
      setLoading(false);
    };

    initApp();
  }, []);

  if (loading) {
      return (
        <div className="app-splash">
            <div className="splash-logo-container">
                <Cpu size={40} />
            </div>
            <h1 className="splash-title">Atom</h1>
            <div className="splash-loader">
                <div className="splash-dot" />
                <div className="splash-dot" />
                <div className="splash-dot" />
            </div>
            <p className="splash-text">Initializing Workspace</p>
        </div>
      );
  }

  if (initError) {
      return (
          <div className="flex flex-col items-center justify-center h-screen bg-slate-50 p-6 text-center">
              <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-6">
                  <AlertTriangle size={32} />
              </div>
              <h1 className="text-xl font-bold text-slate-900 mb-2">Initialization Failed</h1>
              <p className="text-slate-500 mb-6 max-w-xs">{initError}</p>
              <button onClick={() => window.location.reload()} className="px-6 py-3 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 shadow-sm hover:bg-slate-50 flex items-center">
                  <RefreshCw size={18} className="mr-2"/> Retry
              </button>
          </div>
      );
  }

  return (
    <Layout>
      <Suspense fallback={<LoadingFallback />}>
          <Routes>
            <Route path="/onboarding/:step" element={<Onboarding />} />
            <Route path="/dashboard" element={<Dashboard />} />
            
            <Route path="/tasks" element={<TasksList />} />
            <Route path="/task/:id" element={<TaskDetail />} />
            
            <Route path="/projects" element={<ProjectsList />} />
            <Route path="/project/:id" element={<ProjectDetail />} />
            
            <Route path="/calendar" element={<Calendar />} />
            <Route path="/event/:id" element={<EventDetail />} />
            
            <Route path="/boards" element={<BoardsList />} />
            <Route path="/board/:id" element={<BoardDetail />} />

            <Route path="/search" element={<Search />} />
            <Route path="/ai" element={<AIHub />} />
            <Route path="/settings" element={<Settings />} />
            
            <Route path="/" element={<Navigate to={onboarded ? "/dashboard" : "/onboarding/1"} replace />} />
          </Routes>
      </Suspense>
    </Layout>
  );
};

export default function App() {
  return (
    <HashRouter>
      <AppContent />
    </HashRouter>
  );
}
