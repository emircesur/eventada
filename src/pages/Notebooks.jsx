import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { formatDateTime } from '../utils/helpers';
import { Plus, BookOpen, Trash2, Edit3, Search, Clock } from 'lucide-react';

export default function Notebooks() {
  const { notebooks, addNotebook, deleteNotebook } = useData();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const filtered = notebooks.filter(n =>
    !search || n.title?.toLowerCase().includes(search.toLowerCase()) ||
    n.content?.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = () => {
    const nb = addNotebook({ title: 'Untitled Notebook' });
    navigate(`/notebooks/${nb.id}`);
  };

  const handleDelete = (e, id) => {
    e.stopPropagation();
    e.preventDefault();
    if (confirm('Delete this notebook?')) deleteNotebook(id);
  };

  const getPreview = (content) => {
    if (!content) return '';
    const plain = content.replace(/[#*_`>\-\[\]()!]/g, '').trim();
    return plain.length > 120 ? plain.slice(0, 120) + '...' : plain;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Notebooks</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Markdown notebooks for event planning.</p>
        </div>
        <button onClick={handleAdd} className="btn-primary">
          <Plus size={16} /> New Notebook
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search notebooks..."
          className="input pl-9"
        />
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="card text-center py-12">
          <BookOpen size={40} className="mx-auto text-slate-300 dark:text-slate-600 mb-3" />
          <p className="text-slate-500 dark:text-slate-400">
            {notebooks.length === 0 ? 'No notebooks yet. Create your first one!' : 'No notebooks match your search.'}
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(nb => (
            <Link
              key={nb.id}
              to={`/notebooks/${nb.id}`}
              className="card group hover:border-primary-300 dark:hover:border-primary-700 transition-all cursor-pointer"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Edit3 size={16} className="text-primary-500 flex-shrink-0" />
                  <h3 className="font-semibold truncate">{nb.title}</h3>
                </div>
                <button
                  onClick={(e) => handleDelete(e, nb.id)}
                  className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-red-500 
                             opacity-0 group-hover:opacity-100 transition-all flex-shrink-0"
                  title="Delete notebook"
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-3 mb-3">
                {getPreview(nb.content)}
              </p>
              <div className="flex items-center gap-1 text-xs text-slate-400 dark:text-slate-500">
                <Clock size={11} />
                {formatDateTime(nb.updatedAt)}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
