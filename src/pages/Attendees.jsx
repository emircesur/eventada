import { useState, useMemo, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { RSVP_OPTIONS, RSVP_COLORS, attendeesCSVHeader, attendeeToCSVRow, downloadFile, readFileAsText, generateId } from '../utils/helpers';
import {
  Plus, Search, Download, Upload, Trash2, Eye, UserCheck, Filter, X, Star, Users, ChevronDown
} from 'lucide-react';

export default function Attendees() {
  const { attendees, addAttendee, deleteAttendee } = useData();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [filterRsvp, setFilterRsvp] = useState('All');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState(emptyForm());
  const [showExport, setShowExport] = useState(false);
  const importFileRef = useRef(null);

  function emptyForm() {
    return { name: '', email: '', phone: '', rsvp: 'Pending', dietary: '', accessibility: '', vip: false, tags: '', notes: '' };
  }

  const filtered = useMemo(() => {
    return attendees.filter(a => {
      const matchSearch = !search ||
        a.name?.toLowerCase().includes(search.toLowerCase()) ||
        a.email?.toLowerCase().includes(search.toLowerCase()) ||
        a.phone?.includes(search) ||
        (a.tags || []).some(t => t.toLowerCase().includes(search.toLowerCase()));
      const matchRsvp = filterRsvp === 'All' || a.rsvp === filterRsvp;
      return matchSearch && matchRsvp;
    });
  }, [attendees, search, filterRsvp]);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const tags = form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [];
    addAttendee({ ...form, tags });
    setForm(emptyForm());
    setShowAdd(false);
  };

  const handleExportCSV = () => {
    const csv = [attendeesCSVHeader, ...attendees.map(attendeeToCSVRow)].join('\n');
    downloadFile(csv, 'attendees.csv', 'text/csv');
    setShowExport(false);
  };

  const handleExportJSON = () => {
    const json = JSON.stringify(attendees, null, 2);
    downloadFile(json, 'attendees.json', 'application/json');
    setShowExport(false);
  };

  const handleExportTXT = () => {
    const lines = attendees.map(a =>
      `Name: ${a.name || ''}\nEmail: ${a.email || ''}\nPhone: ${a.phone || ''}\nRSVP: ${a.rsvp || 'Pending'}\nVIP: ${a.vip ? 'Yes' : 'No'}\nDietary: ${a.dietary || ''}\nAccessibility: ${a.accessibility || ''}\nTags: ${(a.tags || []).join(', ')}\nNotes: ${a.notes || ''}\n`
    ).join('\n' + '—'.repeat(40) + '\n\n');
    downloadFile(`Attendees Export\n${'='.repeat(40)}\n\n${lines}`, 'attendees.txt', 'text/plain');
    setShowExport(false);
  };

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await readFileAsText(file);
      if (file.name.endsWith('.json')) {
        const data = JSON.parse(text);
        const list = Array.isArray(data) ? data : [];
        list.forEach(a => addAttendee({
          name: a.name || 'Unnamed',
          email: a.email || '',
          phone: a.phone || '',
          rsvp: a.rsvp || 'Pending',
          dietary: a.dietary || '',
          accessibility: a.accessibility || '',
          vip: !!a.vip,
          tags: Array.isArray(a.tags) ? a.tags : [],
          notes: a.notes || ''
        }));
        alert(`Imported ${list.length} attendee(s) from JSON.`);
      } else if (file.name.endsWith('.txt')) {
        // Parse TXT blocks separated by dashes
        const blocks = text.split(/—{5,}/).map(b => b.trim()).filter(Boolean);
        let count = 0;
        blocks.forEach(block => {
          const get = (key) => { const m = block.match(new RegExp(`^${key}:\\s*(.*)`, 'mi')); return m ? m[1].trim() : ''; };
          const name = get('Name');
          if (!name) return;
          addAttendee({
            name, email: get('Email'), phone: get('Phone'), rsvp: get('RSVP') || 'Pending',
            vip: get('VIP').toLowerCase() === 'yes', dietary: get('Dietary'),
            accessibility: get('Accessibility'),
            tags: get('Tags') ? get('Tags').split(',').map(t => t.trim()).filter(Boolean) : [],
            notes: get('Notes')
          });
          count++;
        });
        alert(`Imported ${count} attendee(s) from TXT.`);
      } else {
        alert('Unsupported file type. Please use .json or .txt files.');
      }
    } catch (err) {
      alert('Import failed: ' + err.message);
    } finally {
      if (importFileRef.current) importFileRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Attendees</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">{attendees.length} total attendees</p>
        </div>
        <div className="flex gap-2">
          {/* Import */}
          <input ref={importFileRef} type="file" accept=".json,.txt" onChange={handleImportFile} className="hidden" id="import-attendees" />
          <label htmlFor="import-attendees" className="btn-secondary cursor-pointer">
            <Upload size={16} /> Import
          </label>

          {/* Export dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowExport(!showExport)}
              className="btn-secondary"
              disabled={!attendees.length}
            >
              <Download size={16} /> Export <ChevronDown size={14} />
            </button>
            {showExport && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowExport(false)} />
                <div className="absolute right-0 mt-1 w-40 bg-white dark:bg-slate-800 border rounded-lg shadow-lg z-50 py-1">
                  <button onClick={handleExportCSV} className="w-full text-left px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                    Export as CSV
                  </button>
                  <button onClick={handleExportJSON} className="w-full text-left px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                    Export as JSON
                  </button>
                  <button onClick={handleExportTXT} className="w-full text-left px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                    Export as TXT
                  </button>
                </div>
              </>
            )}
          </div>

          <button onClick={() => setShowAdd(true)} className="btn-primary">
            <Plus size={16} /> Add Attendee
          </button>
        </div>
      </div>

      {/* Search / Filter bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, phone or tag..."
            className="input pl-9"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-slate-400" />
          <select
            value={filterRsvp}
            onChange={(e) => setFilterRsvp(e.target.value)}
            className="input w-auto"
          >
            <option value="All">All RSVP</option>
            {RSVP_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>
      </div>

      {/* Add attendee modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4" onClick={() => setShowAdd(false)}>
          <div className="card w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">Add Attendee</h2>
              <button onClick={() => setShowAdd(false)} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleAdd} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">Name *</label>
                  <input className="input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
                </div>
                <div>
                  <label className="label">Email</label>
                  <input className="input" type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
                </div>
                <div>
                  <label className="label">Phone</label>
                  <input className="input" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
                </div>
                <div>
                  <label className="label">RSVP Status</label>
                  <select className="input" value={form.rsvp} onChange={e => setForm({...form, rsvp: e.target.value})}>
                    {RSVP_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
              </div>

              <div className="border-t pt-4">
                <h3 className="text-sm font-semibold mb-3">Extensive Needs</h3>
                <div className="space-y-3">
                  <div>
                    <label className="label">Dietary Restrictions</label>
                    <input className="input" value={form.dietary} onChange={e => setForm({...form, dietary: e.target.value})}
                      placeholder="e.g. Vegetarian, Gluten-free" />
                  </div>
                  <div>
                    <label className="label">Accessibility Requirements</label>
                    <input className="input" value={form.accessibility} onChange={e => setForm({...form, accessibility: e.target.value})}
                      placeholder="e.g. Wheelchair access, Sign language" />
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" id="vip" checked={form.vip} onChange={e => setForm({...form, vip: e.target.checked})}
                      className="w-4 h-4 text-primary-600 rounded" />
                    <label htmlFor="vip" className="text-sm font-medium flex items-center gap-1">
                      <Star size={14} className="text-yellow-500" /> VIP Status
                    </label>
                  </div>
                  <div>
                    <label className="label">Tags (comma separated)</label>
                    <input className="input" value={form.tags} onChange={e => setForm({...form, tags: e.target.value})}
                      placeholder="e.g. Speaker, Sponsor, Press" />
                  </div>
                </div>
              </div>

              <div>
                <label className="label">Notes</label>
                <textarea className="input min-h-[80px] resize-y" value={form.notes}
                  onChange={e => setForm({...form, notes: e.target.value})}
                  placeholder="Any additional notes about this attendee..." />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAdd(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Add Attendee</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Attendee list */}
      {filtered.length === 0 ? (
        <div className="card text-center py-12">
          <Users size={40} className="mx-auto text-slate-300 dark:text-slate-600 mb-3" />
          <p className="text-slate-500 dark:text-slate-400">
            {attendees.length === 0 ? 'No attendees yet. Add your first one!' : 'No attendees match your search.'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                <th className="pb-3 pr-4">Name</th>
                <th className="pb-3 pr-4 hidden sm:table-cell">Email</th>
                <th className="pb-3 pr-4 hidden md:table-cell">Phone</th>
                <th className="pb-3 pr-4">RSVP</th>
                <th className="pb-3 pr-4 hidden lg:table-cell">Tags</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filtered.map((a) => (
                <tr key={a.id} className="group hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2">
                      {a.vip && <Star size={14} className="text-yellow-500 fill-yellow-500 flex-shrink-0" />}
                      <span className="font-medium">{a.name}</span>
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-sm text-slate-500 dark:text-slate-400 hidden sm:table-cell">{a.email}</td>
                  <td className="py-3 pr-4 text-sm text-slate-500 dark:text-slate-400 hidden md:table-cell">{a.phone}</td>
                  <td className="py-3 pr-4">
                    <span className={`badge ${RSVP_COLORS[a.rsvp] || RSVP_COLORS.Pending}`}>{a.rsvp || 'Pending'}</span>
                  </td>
                  <td className="py-3 pr-4 hidden lg:table-cell">
                    <div className="flex flex-wrap gap-1">
                      {(a.tags || []).slice(0, 3).map(tag => (
                        <span key={tag} className="badge bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300">{tag}</span>
                      ))}
                      {(a.tags || []).length > 3 && <span className="text-xs text-slate-400">+{a.tags.length - 3}</span>}
                    </div>
                  </td>
                  <td className="py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => navigate(`/attendees/${a.id}`)}
                        className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-primary-500 transition-colors"
                        title="View details"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        onClick={() => { if (confirm('Delete this attendee?')) deleteAttendee(a.id); }}
                        className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-red-500 transition-colors"
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
