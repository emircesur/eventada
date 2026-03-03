import { useState, useRef } from 'react';
import { useData } from '../context/DataContext';
import { downloadFile, readFileAsText } from '../utils/helpers';
import {
  Download, Upload, Trash2, AlertTriangle, Shield,
  Database, HardDrive, Info
} from 'lucide-react';

export default function Settings() {
  const { eventSettings, updateEventSettings, exportAllData, importAllData } = useData();
  const fileRef = useRef(null);
  const [importing, setImporting] = useState(false);
  const [status, setStatus] = useState('');

  const handleExport = async () => {
    try {
      const data = await exportAllData();
      const json = JSON.stringify(data, null, 2);
      const dateStr = new Date().toISOString().slice(0, 10);
      downloadFile(json, `eventada-backup-${dateStr}.json`, 'application/json');
      setStatus('Data exported successfully!');
      setTimeout(() => setStatus(''), 3000);
    } catch (err) {
      setStatus('Export failed: ' + err.message);
    }
  };

  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    try {
      const text = await readFileAsText(file);
      const data = JSON.parse(text);
      await importAllData(data);
      setStatus('Data imported successfully! All data restored.');
      setTimeout(() => setStatus(''), 3000);
    } catch (err) {
      setStatus('Import failed: ' + err.message);
    } finally {
      setImporting(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleClearAll = async () => {
    if (!confirm('⚠️ This will PERMANENTLY delete ALL your data. This cannot be undone.\n\nAre you sure?')) return;
    if (!confirm('Last chance! Type OK in the next prompt if you really want to delete everything.')) return;
    try {
      const { storage } = await import('../utils/storage');
      await storage.clearAll();
      window.location.reload();
    } catch (err) {
      setStatus('Clear failed: ' + err.message);
    }
  };

  return (
    <div className="space-y-8 max-w-2xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Manage your event and data.</p>
      </div>

      {/* Status banner */}
      {status && (
        <div className={`flex items-center gap-2 px-4 py-3 rounded-lg text-sm font-medium ${
          status.includes('fail') ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
            : 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
        }`}>
          <Info size={16} />
          {status}
        </div>
      )}

      {/* Event settings */}
      <div className="card space-y-4">
        <h2 className="font-semibold text-base flex items-center gap-2">
          <Database size={18} className="text-primary-500" /> Event Details
        </h2>
        <div className="grid gap-4">
          <div>
            <label className="label">Event Name</label>
            <input
              className="input"
              value={eventSettings.name || ''}
              onChange={(e) => updateEventSettings({ name: e.target.value })}
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Event Date & Time</label>
              <input
                type="datetime-local"
                className="input"
                value={eventSettings.date || ''}
                onChange={(e) => updateEventSettings({ date: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Location</label>
              <input
                className="input"
                value={eventSettings.location || ''}
                onChange={(e) => updateEventSettings({ location: e.target.value })}
                placeholder="Event location"
              />
            </div>
          </div>
          <div>
            <label className="label">Description</label>
            <textarea
              className="input min-h-[80px] resize-y"
              value={eventSettings.description || ''}
              onChange={(e) => updateEventSettings({ description: e.target.value })}
              placeholder="Brief description of your event..."
            />
          </div>
        </div>
      </div>

      {/* Data management */}
      <div className="card space-y-4">
        <h2 className="font-semibold text-base flex items-center gap-2">
          <HardDrive size={18} className="text-primary-500" /> Data Management
        </h2>
        <div className="flex items-start gap-2 text-sm text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-700/30 p-3 rounded-lg">
          <Shield size={16} className="text-green-500 mt-0.5 flex-shrink-0" />
          <p>All your data is stored locally in your browser using IndexedDB. No data is ever sent to any server. Use the backup/restore features below to protect your data.</p>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <button onClick={handleExport} className="btn-primary justify-center">
            <Download size={16} /> Export Backup (JSON)
          </button>
          <div>
            <input
              ref={fileRef}
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
              id="import-file"
            />
            <label htmlFor="import-file" className="btn-secondary justify-center w-full cursor-pointer">
              <Upload size={16} /> {importing ? 'Importing...' : 'Import Backup (JSON)'}
            </label>
          </div>
        </div>
      </div>

      {/* Danger zone */}
      <div className="card border-red-200 dark:border-red-900/50 space-y-4">
        <h2 className="font-semibold text-base flex items-center gap-2 text-red-600 dark:text-red-400">
          <AlertTriangle size={18} /> Danger Zone
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          This action will permanently delete all attendees, notebooks, sticky notes, and event settings from your browser.
        </p>
        <button onClick={handleClearAll} className="btn-danger">
          <Trash2 size={16} /> Clear All Data
        </button>
      </div>

      {/* About */}
      <div className="text-xs text-slate-400 dark:text-slate-500 text-center space-y-1">
        <p className="font-semibold">Eventada — Planner & Notebook <span className="text-primary-400">by KIYMIK</span></p>
        <p>v1.0.0 · 100% client-side · No servers · Your data, your privacy</p>
      </div>
    </div>
  );
}
