import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { getCountdown } from '../utils/helpers';
import {
  Users, UserCheck, UserX, Clock, Plus, X, BookOpen,
  CalendarDays, MapPin, StickyNote, Trash2, ArrowRight
} from 'lucide-react';

export default function Dashboard() {
  const {
    attendees, notebooks, stickyNotes, eventSettings,
    updateEventSettings, addStickyNote, updateStickyNote, deleteStickyNote
  } = useData();
  const [countdown, setCountdown] = useState(null);
  const [newNote, setNewNote] = useState('');

  // Countdown timer
  useEffect(() => {
    if (!eventSettings.date) return;
    const tick = () => setCountdown(getCountdown(eventSettings.date));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [eventSettings.date]);

  const confirmed = attendees.filter(a => a.rsvp === 'Confirmed').length;
  const declined = attendees.filter(a => a.rsvp === 'Declined').length;
  const pending = attendees.filter(a => a.rsvp === 'Pending' || !a.rsvp).length;
  const vips = attendees.filter(a => a.vip).length;

  const handleAddSticky = () => {
    if (!newNote.trim()) return;
    addStickyNote(newNote.trim());
    setNewNote('');
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Overview of your event planning.</p>
      </div>

      {/* Event info bar */}
      <div className="card">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex-1 min-w-0">
            <input
              type="text"
              value={eventSettings.name}
              onChange={(e) => updateEventSettings({ name: e.target.value })}
              className="text-xl font-bold bg-transparent border-none outline-none w-full placeholder-slate-400
                         text-slate-900 dark:text-white"
              placeholder="Event Name"
            />
            <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-slate-500 dark:text-slate-400">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <CalendarDays size={14} />
                <input
                  type="datetime-local"
                  value={eventSettings.date || ''}
                  onChange={(e) => updateEventSettings({ date: e.target.value })}
                  className="bg-transparent border-none outline-none text-sm cursor-pointer"
                />
              </label>
              <label className="flex items-center gap-1.5">
                <MapPin size={14} />
                <input
                  type="text"
                  value={eventSettings.location || ''}
                  onChange={(e) => updateEventSettings({ location: e.target.value })}
                  className="bg-transparent border-none outline-none text-sm placeholder-slate-400"
                  placeholder="Location"
                />
              </label>
            </div>
          </div>

          {/* Countdown */}
          {countdown && !countdown.passed && (
            <div className="flex items-center gap-3 bg-primary-50 dark:bg-primary-950/40 px-4 py-3 rounded-xl">
              <Clock size={20} className="text-primary-500" />
              <div className="flex gap-3 text-center">
                {[
                  { val: countdown.days, label: 'days' },
                  { val: countdown.hours, label: 'hrs' },
                  { val: countdown.minutes, label: 'min' },
                  { val: countdown.seconds, label: 'sec' }
                ].map(({ val, label }) => (
                  <div key={label}>
                    <div className="text-xl font-bold text-primary-600 dark:text-primary-400 tabular-nums">{val}</div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {countdown && countdown.passed && (
            <div className="badge bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 text-sm px-4 py-2">
              Event has passed!
            </div>
          )}
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Attendees', value: attendees.length, icon: Users, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-950/30' },
          { label: 'Confirmed', value: confirmed, icon: UserCheck, color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-950/30' },
          { label: 'Declined', value: declined, icon: UserX, color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-950/30' },
          { label: 'VIPs', value: vips, icon: Users, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-950/30' }
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="card flex items-center gap-4">
            <div className={`w-10 h-10 rounded-lg ${bg} flex items-center justify-center flex-shrink-0`}>
              <Icon size={20} className={color} />
            </div>
            <div>
              <p className="text-2xl font-bold">{value}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Quick links */}
      <div className="grid sm:grid-cols-2 gap-4">
        <Link to="/attendees" className="card group hover:border-primary-300 dark:hover:border-primary-700 transition-all">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary-50 dark:bg-primary-950/30 flex items-center justify-center">
                <Users size={20} className="text-primary-500" />
              </div>
              <div>
                <h3 className="font-semibold">Attendees</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {attendees.length} registered · {pending} pending
                </p>
              </div>
            </div>
            <ArrowRight size={18} className="text-slate-400 group-hover:text-primary-500 transition-colors" />
          </div>
        </Link>
        <Link to="/notebooks" className="card group hover:border-primary-300 dark:hover:border-primary-700 transition-all">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary-50 dark:bg-primary-950/30 flex items-center justify-center">
                <BookOpen size={20} className="text-primary-500" />
              </div>
              <div>
                <h3 className="font-semibold">Notebooks</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">{notebooks.length} notebooks</p>
              </div>
            </div>
            <ArrowRight size={18} className="text-slate-400 group-hover:text-primary-500 transition-colors" />
          </div>
        </Link>
      </div>

      {/* Sticky Notes */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <StickyNote size={20} className="text-yellow-500" />
            Quick Notes
          </h2>
        </div>
        <div className="flex gap-3 mb-4">
          <input
            type="text"
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddSticky()}
            placeholder="Jot down a quick thought..."
            className="input flex-1"
          />
          <button onClick={handleAddSticky} className="btn-primary" title="Add note">
            <Plus size={16} />
            Add
          </button>
        </div>
        {stickyNotes.length === 0 ? (
          <p className="text-sm text-slate-400 dark:text-slate-500 italic">No quick notes yet. Add one above!</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {stickyNotes.map((note) => (
              <div
                key={note.id}
                className={`${note.color || 'bg-yellow-200'} dark:opacity-90 rounded-lg p-3 min-h-[100px] relative group shadow-sm`}
              >
                <button
                  onClick={() => deleteStickyNote(note.id)}
                  className="absolute top-1.5 right-1.5 p-1 rounded hover:bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 size={13} className="text-slate-700" />
                </button>
                <textarea
                  value={note.text}
                  onChange={(e) => updateStickyNote(note.id, { text: e.target.value })}
                  className="w-full h-full min-h-[80px] bg-transparent border-none outline-none resize-none text-sm text-slate-800 placeholder-slate-500"
                  placeholder="Write something..."
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
