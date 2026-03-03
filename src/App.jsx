import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Attendees from './pages/Attendees';
import AttendeeDetail from './pages/AttendeeDetail';
import Notebooks from './pages/Notebooks';
import NotebookEditor from './pages/NotebookEditor';
import Settings from './pages/Settings';
import { useData } from './context/DataContext';

export default function App() {
  const { loading } = useData();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Loading your data...</p>
        </div>
      </div>
    );
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/attendees" element={<Attendees />} />
        <Route path="/attendees/:id" element={<AttendeeDetail />} />
        <Route path="/notebooks" element={<Notebooks />} />
        <Route path="/notebooks/:id" element={<NotebookEditor />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
