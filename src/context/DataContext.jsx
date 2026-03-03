import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import storage, { KEYS } from '../utils/storage';
import { generateId } from '../utils/helpers';

const DataContext = createContext();

const DEFAULT_EVENT = {
  name: 'My Event',
  date: '',
  location: '',
  description: ''
};

export function DataProvider({ children }) {
  const [attendees, setAttendees] = useState([]);
  const [notebooks, setNotebooks] = useState([]);
  const [stickyNotes, setStickyNotes] = useState([]);
  const [eventSettings, setEventSettings] = useState(DEFAULT_EVENT);
  const [loading, setLoading] = useState(true);

  // Load all data on mount
  useEffect(() => {
    (async () => {
      const [a, n, s, e] = await Promise.all([
        storage.get(KEYS.ATTENDEES),
        storage.get(KEYS.NOTEBOOKS),
        storage.get(KEYS.STICKY_NOTES),
        storage.get(KEYS.EVENT_SETTINGS)
      ]);
      if (a) setAttendees(a);
      if (n) setNotebooks(n);
      if (s) setStickyNotes(s);
      if (e) setEventSettings(e);
      setLoading(false);
    })();
  }, []);

  // Persist helpers
  const persist = useCallback(async (key, data) => {
    await storage.set(key, data);
  }, []);

  // ---- ATTENDEES ----
  const addAttendee = useCallback((attendee) => {
    const newA = { id: generateId(), createdAt: new Date().toISOString(), ...attendee };
    setAttendees(prev => {
      const next = [...prev, newA];
      persist(KEYS.ATTENDEES, next);
      return next;
    });
    return newA;
  }, [persist]);

  const updateAttendee = useCallback((id, updates) => {
    setAttendees(prev => {
      const next = prev.map(a => a.id === id ? { ...a, ...updates, updatedAt: new Date().toISOString() } : a);
      persist(KEYS.ATTENDEES, next);
      return next;
    });
  }, [persist]);

  const deleteAttendee = useCallback((id) => {
    setAttendees(prev => {
      const next = prev.filter(a => a.id !== id);
      persist(KEYS.ATTENDEES, next);
      return next;
    });
  }, [persist]);

  // ---- NOTEBOOKS ----
  const addNotebook = useCallback((notebook) => {
    const newN = {
      id: generateId(),
      title: notebook.title || 'Untitled Notebook',
      content: notebook.content || '# New Notebook\n\nStart writing here...',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setNotebooks(prev => {
      const next = [...prev, newN];
      persist(KEYS.NOTEBOOKS, next);
      return next;
    });
    return newN;
  }, [persist]);

  const updateNotebook = useCallback((id, updates) => {
    setNotebooks(prev => {
      const next = prev.map(n => n.id === id ? { ...n, ...updates, updatedAt: new Date().toISOString() } : n);
      persist(KEYS.NOTEBOOKS, next);
      return next;
    });
  }, [persist]);

  const deleteNotebook = useCallback((id) => {
    setNotebooks(prev => {
      const next = prev.filter(n => n.id !== id);
      persist(KEYS.NOTEBOOKS, next);
      return next;
    });
  }, [persist]);

  // ---- STICKY NOTES ----
  const addStickyNote = useCallback((text = '') => {
    const newS = { id: generateId(), text, color: getRandomColor(), createdAt: new Date().toISOString() };
    setStickyNotes(prev => {
      const next = [...prev, newS];
      persist(KEYS.STICKY_NOTES, next);
      return next;
    });
    return newS;
  }, [persist]);

  const updateStickyNote = useCallback((id, updates) => {
    setStickyNotes(prev => {
      const next = prev.map(s => s.id === id ? { ...s, ...updates } : s);
      persist(KEYS.STICKY_NOTES, next);
      return next;
    });
  }, [persist]);

  const deleteStickyNote = useCallback((id) => {
    setStickyNotes(prev => {
      const next = prev.filter(s => s.id !== id);
      persist(KEYS.STICKY_NOTES, next);
      return next;
    });
  }, [persist]);

  // ---- EVENT SETTINGS ----
  const updateEventSettings = useCallback((updates) => {
    setEventSettings(prev => {
      const next = { ...prev, ...updates };
      persist(KEYS.EVENT_SETTINGS, next);
      return next;
    });
  }, [persist]);

  // ---- IMPORT / EXPORT ----
  const exportAllData = useCallback(async () => {
    return await storage.exportAll();
  }, []);

  const importAllData = useCallback(async (data) => {
    await storage.importAll(data);
    // Reload state from storage
    const [a, n, s, e] = await Promise.all([
      storage.get(KEYS.ATTENDEES),
      storage.get(KEYS.NOTEBOOKS),
      storage.get(KEYS.STICKY_NOTES),
      storage.get(KEYS.EVENT_SETTINGS)
    ]);
    if (a) setAttendees(a); else setAttendees([]);
    if (n) setNotebooks(n); else setNotebooks([]);
    if (s) setStickyNotes(s); else setStickyNotes([]);
    if (e) setEventSettings(e); else setEventSettings(DEFAULT_EVENT);
  }, []);

  return (
    <DataContext.Provider value={{
      loading,
      attendees, addAttendee, updateAttendee, deleteAttendee,
      notebooks, addNotebook, updateNotebook, deleteNotebook,
      stickyNotes, addStickyNote, updateStickyNote, deleteStickyNote,
      eventSettings, updateEventSettings,
      exportAllData, importAllData
    }}>
      {children}
    </DataContext.Provider>
  );
}

function getRandomColor() {
  const colors = ['bg-yellow-200', 'bg-green-200', 'bg-blue-200', 'bg-pink-200', 'bg-purple-200', 'bg-orange-200'];
  return colors[Math.floor(Math.random() * colors.length)];
}

export const useData = () => useContext(DataContext);
