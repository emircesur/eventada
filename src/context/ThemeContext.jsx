import { createContext, useContext, useEffect, useState } from 'react';
import storage, { KEYS } from '../utils/storage';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    (async () => {
      const saved = await storage.get(KEYS.THEME);
      if (saved === 'dark') {
        setDark(true);
        document.documentElement.classList.add('dark');
      } else if (saved === 'light') {
        setDark(false);
        document.documentElement.classList.remove('dark');
      } else {
        // System preference
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        setDark(prefersDark);
        if (prefersDark) document.documentElement.classList.add('dark');
      }
    })();
  }, []);

  const toggleTheme = async () => {
    const next = !dark;
    setDark(next);
    if (next) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    await storage.set(KEYS.THEME, next ? 'dark' : 'light');
  };

  return (
    <ThemeContext.Provider value={{ dark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
