import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { marked } from 'marked';
import { downloadFile, readFileAsText } from '../utils/helpers';
import {
  ArrowLeft, Save, Download, Upload, FileText, Eye, Edit3,
  Columns, Trash2, Check, ChevronDown
} from 'lucide-react';

// Configure marked
marked.setOptions({
  breaks: true,
  gfm: true
});

export default function NotebookEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { notebooks, updateNotebook, deleteNotebook } = useData();
  const notebook = notebooks.find(n => n.id === id);

  const [title, setTitle] = useState(notebook?.title || '');
  const [content, setContent] = useState(notebook?.content || '');
  const [view, setView] = useState('split'); // 'edit', 'preview', 'split'
  const [saved, setSaved] = useState(true);
  const [showExport, setShowExport] = useState(false);
  const importRef = useRef(null);
  const autoSaveTimer = useRef(null);
  const textareaRef = useRef(null);

  // Auto-save
  const doSave = useCallback(() => {
    if (!notebook) return;
    updateNotebook(id, { title, content });
    setSaved(true);
  }, [id, title, content, notebook, updateNotebook]);

  useEffect(() => {
    if (!notebook) return;
    setSaved(false);
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = setTimeout(doSave, 1000);
    return () => { if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current); };
  }, [title, content, doSave, notebook]);

  if (!notebook) {
    return (
      <div className="space-y-4">
        <Link to="/notebooks" className="btn-secondary inline-flex">
          <ArrowLeft size={16} /> Back to Notebooks
        </Link>
        <div className="card text-center py-12">
          <p className="text-slate-500 dark:text-slate-400">Notebook not found.</p>
        </div>
      </div>
    );
  }

  const handleExportMd = () => {
    downloadFile(content, `${title || 'notebook'}.md`, 'text/markdown');
    setShowExport(false);
  };

  const handleExportTxt = () => {
    downloadFile(`${title}\n${'='.repeat(title.length)}\n\n${content}`, `${title || 'notebook'}.txt`, 'text/plain');
    setShowExport(false);
  };

  const handleExportJson = () => {
    const data = JSON.stringify({ title, content, exportedAt: new Date().toISOString() }, null, 2);
    downloadFile(data, `${title || 'notebook'}.json`, 'application/json');
    setShowExport(false);
  };

  const handleExportPdf = async () => {
    const html = marked.parse(content);
    const container = document.createElement('div');
    container.className = 'markdown-preview';
    container.style.padding = '40px';
    container.style.fontFamily = 'system-ui, sans-serif';
    container.style.color = '#1e293b';
    container.innerHTML = `<h1 style="margin-bottom:16px">${title}</h1>${html}`;
    document.body.appendChild(container);

    try {
      const html2pdf = (await import('html2pdf.js')).default;
      await html2pdf().set({
        margin: [10, 10],
        filename: `${title || 'notebook'}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      }).from(container).save();
    } catch (err) {
      console.error('PDF export error:', err);
      alert('PDF export failed. Try exporting as Markdown instead.');
    } finally {
      document.body.removeChild(container);
    }
  };

  const handleDelete = () => {
    if (confirm('Delete this notebook?')) {
      deleteNotebook(id);
      navigate('/notebooks');
    }
  };

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await readFileAsText(file);
      if (file.name.endsWith('.json')) {
        const data = JSON.parse(text);
        if (data.title) setTitle(data.title);
        if (data.content) setContent(data.content);
      } else {
        // .md or .txt — load entire content
        setContent(text);
        // Use filename (without extension) as title if current is generic
        if (title === 'Untitled Notebook' || !title) {
          setTitle(file.name.replace(/\.(md|txt)$/, ''));
        }
      }
    } catch (err) {
      alert('Import failed: ' + err.message);
    } finally {
      if (importRef.current) importRef.current.value = '';
    }
  };

  const renderedHTML = marked.parse(content);

  return (
    <div className="space-y-4 h-full flex flex-col" style={{ minHeight: 'calc(100vh - 180px)' }}>
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <Link to="/notebooks" className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors flex-shrink-0">
            <ArrowLeft size={18} />
          </Link>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="text-lg font-bold bg-transparent border-none outline-none flex-1 min-w-0 text-slate-900 dark:text-white"
            placeholder="Notebook title..."
          />
          <span className="flex items-center gap-1 text-xs text-slate-400 flex-shrink-0">
            {saved ? <><Check size={12} className="text-green-500" /> Saved</> : 'Saving...'}
          </span>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {/* View toggles */}
          <div className="flex bg-slate-100 dark:bg-slate-700 rounded-lg p-0.5">
            {[
              { key: 'edit', icon: Edit3, label: 'Edit' },
              { key: 'split', icon: Columns, label: 'Split' },
              { key: 'preview', icon: Eye, label: 'Preview' }
            ].map(({ key, icon: Icon, label }) => (
              <button
                key={key}
                onClick={() => setView(key)}
                className={`p-1.5 rounded-md transition-colors ${
                  view === key
                    ? 'bg-white dark:bg-slate-600 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
                title={label}
              >
                <Icon size={16} />
              </button>
            ))}
          </div>
          {/* Import */}
          <input ref={importRef} type="file" accept=".md,.txt,.json" onChange={handleImportFile} className="hidden" id="import-notebook" />
          <label htmlFor="import-notebook" className="btn-secondary text-xs py-1.5 px-2.5 cursor-pointer">
            <Upload size={14} /> Import
          </label>
          {/* Export dropdown */}
          <div className="relative">
            <button onClick={() => setShowExport(!showExport)} className="btn-secondary text-xs py-1.5 px-2.5">
              <Download size={14} /> Export <ChevronDown size={12} />
            </button>
            {showExport && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowExport(false)} />
                <div className="absolute right-0 mt-1 w-36 bg-white dark:bg-slate-800 border rounded-lg shadow-lg z-50 py-1">
                  <button onClick={handleExportMd} className="w-full text-left px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                    Markdown (.md)
                  </button>
                  <button onClick={handleExportTxt} className="w-full text-left px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                    Plain Text (.txt)
                  </button>
                  <button onClick={handleExportJson} className="w-full text-left px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                    JSON (.json)
                  </button>
                  <button onClick={handleExportPdf} className="w-full text-left px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                    PDF
                  </button>
                </div>
              </>
            )}
          </div>
          <button onClick={handleDelete} className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {/* Editor area */}
      <div className={`flex-1 flex gap-4 min-h-0 ${view === 'split' ? '' : ''}`}>
        {/* Edit pane */}
        {(view === 'edit' || view === 'split') && (
          <div className={`${view === 'split' ? 'w-1/2' : 'w-full'} flex flex-col min-h-0`}>
            <div className="text-xs font-medium text-slate-400 dark:text-slate-500 mb-1 px-1">MARKDOWN</div>
            <textarea
              ref={textareaRef}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="flex-1 w-full bg-white dark:bg-slate-800 border rounded-lg p-4 font-mono text-sm resize-none
                       focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500
                       text-slate-800 dark:text-slate-200 placeholder-slate-400"
              placeholder="Start writing in Markdown..."
              spellCheck={false}
              style={{ minHeight: '400px' }}
            />
          </div>
        )}

        {/* Preview pane */}
        {(view === 'preview' || view === 'split') && (
          <div className={`${view === 'split' ? 'w-1/2' : 'w-full'} flex flex-col min-h-0`}>
            <div className="text-xs font-medium text-slate-400 dark:text-slate-500 mb-1 px-1">PREVIEW</div>
            <div
              className="flex-1 bg-white dark:bg-slate-800 border rounded-lg p-4 overflow-y-auto markdown-preview"
              style={{ minHeight: '400px' }}
              dangerouslySetInnerHTML={{ __html: renderedHTML }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
