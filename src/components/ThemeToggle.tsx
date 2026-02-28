"use client";

import { useState, useEffect } from "react";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<string>(() => (typeof window !== 'undefined' ? (localStorage.getItem('theme') || 'light') : 'light'));

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try { localStorage.setItem('theme', theme); } catch (e) {}
  }, [theme]);

  return (
    <button
      onClick={() => setTheme(t => (t === 'dark' ? 'light' : 'dark'))}
      className="p-2 bg-gray-200 dark:bg-gray-800 rounded"
    >
      {theme === 'dark' ? '🌙' : '☀️'}
    </button>
  );
}
