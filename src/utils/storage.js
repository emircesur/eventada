import localforage from 'localforage';

// Configure localforage
localforage.config({
  driver: [localforage.INDEXEDDB, localforage.LOCALSTORAGE],
  name: 'event-organizer',
  storeName: 'app_data',
  description: 'Eventada Planner & Notebook local data store'
});

const KEYS = {
  ATTENDEES: 'attendees',
  NOTEBOOKS: 'notebooks',
  STICKY_NOTES: 'sticky_notes',
  EVENT_SETTINGS: 'event_settings',
  THEME: 'theme'
};

// Generic CRUD operations
const storage = {
  async get(key) {
    try {
      const data = await localforage.getItem(key);
      return data || null;
    } catch (err) {
      console.error(`Error reading ${key}:`, err);
      return null;
    }
  },

  async set(key, value) {
    try {
      await localforage.setItem(key, value);
      return true;
    } catch (err) {
      console.error(`Error writing ${key}:`, err);
      return false;
    }
  },

  async remove(key) {
    try {
      await localforage.removeItem(key);
      return true;
    } catch (err) {
      console.error(`Error removing ${key}:`, err);
      return false;
    }
  },

  // Export entire database to JSON
  async exportAll() {
    const data = {};
    for (const key of Object.values(KEYS)) {
      data[key] = await localforage.getItem(key);
    }
    return data;
  },

  // Import JSON data from file
  async importAll(data) {
    for (const [key, value] of Object.entries(data)) {
      if (Object.values(KEYS).includes(key) && value !== null) {
        await localforage.setItem(key, value);
      }
    }
  },

  // Clear all data
  async clearAll() {
    await localforage.clear();
  }
};

export { KEYS, storage };
export default storage;
