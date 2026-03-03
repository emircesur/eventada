import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { RSVP_OPTIONS, RSVP_COLORS, formatDateTime } from '../utils/helpers';
import {
  ArrowLeft, Save, Trash2, Star, Mail, Phone, Tag, Clock
} from 'lucide-react';

export default function AttendeeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { attendees, updateAttendee, deleteAttendee } = useData();

  const attendee = attendees.find(a => a.id === id);
  const [form, setForm] = useState(attendee ? { ...attendee, tags: (attendee.tags || []).join(', ') } : null);
  const [saved, setSaved] = useState(false);

  if (!attendee) {
    return (
      <div className="space-y-4">
        <Link to="/attendees" className="btn-secondary inline-flex">
          <ArrowLeft size={16} /> Back to Attendees
        </Link>
        <div className="card text-center py-12">
          <p className="text-slate-500 dark:text-slate-400">Attendee not found.</p>
        </div>
      </div>
    );
  }

  const handleSave = () => {
    const tags = form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [];
    updateAttendee(id, { ...form, tags });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this attendee?')) {
      deleteAttendee(id);
      navigate('/attendees');
    }
  };

  const update = (key, value) => setForm(prev => ({ ...prev, [key]: value }));

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link to="/attendees" className="btn-secondary">
          <ArrowLeft size={16} /> Back
        </Link>
        <div className="flex gap-2">
          <button onClick={handleDelete} className="btn-danger">
            <Trash2 size={16} /> Delete
          </button>
          <button onClick={handleSave} className="btn-primary">
            <Save size={16} /> {saved ? 'Saved!' : 'Save'}
          </button>
        </div>
      </div>

      {/* Main info */}
      <div className="card space-y-5">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center flex-shrink-0">
            <span className="text-xl font-bold text-primary-600 dark:text-primary-400">
              {attendee.name?.charAt(0)?.toUpperCase() || '?'}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <input
              type="text"
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
              className="text-xl font-bold bg-transparent border-none outline-none w-full text-slate-900 dark:text-white"
            />
            <div className="flex items-center gap-2 mt-1">
              <span className={`badge ${RSVP_COLORS[form.rsvp] || RSVP_COLORS.Pending}`}>{form.rsvp || 'Pending'}</span>
              {form.vip && (
                <span className="badge bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200 flex items-center gap-1">
                  <Star size={10} className="fill-current" /> VIP
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label flex items-center gap-1"><Mail size={12} /> Email</label>
            <input className="input" type="email" value={form.email || ''} onChange={e => update('email', e.target.value)} />
          </div>
          <div>
            <label className="label flex items-center gap-1"><Phone size={12} /> Phone</label>
            <input className="input" value={form.phone || ''} onChange={e => update('phone', e.target.value)} />
          </div>
          <div>
            <label className="label">RSVP Status</label>
            <select className="input" value={form.rsvp || 'Pending'} onChange={e => update('rsvp', e.target.value)}>
              {RSVP_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
          <div className="flex items-end">
            <label className="flex items-center gap-2 cursor-pointer pb-2">
              <input type="checkbox" checked={form.vip || false} onChange={e => update('vip', e.target.checked)}
                className="w-4 h-4 text-primary-600 rounded" />
              <span className="text-sm font-medium flex items-center gap-1">
                <Star size={14} className="text-yellow-500" /> VIP Status
              </span>
            </label>
          </div>
        </div>
      </div>

      {/* Extensive Needs */}
      <div className="card space-y-4">
        <h2 className="font-semibold text-base">Extensive Needs</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Dietary Restrictions</label>
            <input className="input" value={form.dietary || ''} onChange={e => update('dietary', e.target.value)}
              placeholder="e.g. Vegetarian, Gluten-free" />
          </div>
          <div>
            <label className="label">Accessibility Requirements</label>
            <input className="input" value={form.accessibility || ''} onChange={e => update('accessibility', e.target.value)}
              placeholder="e.g. Wheelchair access" />
          </div>
        </div>
        <div>
          <label className="label flex items-center gap-1"><Tag size={12} /> Tags (comma separated)</label>
          <input className="input" value={form.tags || ''} onChange={e => update('tags', e.target.value)}
            placeholder="e.g. Speaker, Sponsor, Press" />
        </div>
      </div>

      {/* Notes */}
      <div className="card space-y-3">
        <h2 className="font-semibold text-base">Notes & Conversations</h2>
        <textarea
          className="input min-h-[200px] resize-y font-mono text-sm"
          value={form.notes || ''}
          onChange={e => update('notes', e.target.value)}
          placeholder="Track conversations, accommodations, and follow-ups..."
        />
      </div>

      {/* Timestamps */}
      <div className="flex items-center gap-4 text-xs text-slate-400 dark:text-slate-500">
        <span className="flex items-center gap-1"><Clock size={12} /> Created: {formatDateTime(attendee.createdAt)}</span>
        {attendee.updatedAt && (
          <span className="flex items-center gap-1"><Clock size={12} /> Updated: {formatDateTime(attendee.updatedAt)}</span>
        )}
      </div>
    </div>
  );
}
