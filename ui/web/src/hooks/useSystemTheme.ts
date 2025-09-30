import { useEffect, useState } from 'react';

export function useSystemTheme() {
  const [systemTheme, setSystemTheme] = useState<'light' | 'dark'>('dark');

  useEffect(() => {
    const root = window.document.documentElement;

    root.classList.remove('light', 'dark');

    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';

    root.classList.add(systemTheme);

    setSystemTheme(systemTheme);
  }, []);

  const toggleSystemTheme = () => {
    const root = window.document.documentElement;
    const newTheme = root.classList.contains('dark') ? 'light' : 'dark';
    root.classList.remove('light', 'dark');
    root.classList.add(newTheme);
    setSystemTheme(newTheme);
  };

  return { systemTheme, toggleSystemTheme };
}
