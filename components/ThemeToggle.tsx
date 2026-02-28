"use client";
import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const isDark = document.documentElement.classList.contains('dark');
    setDark(isDark);
  }, []);
  const toggle = () => {
    document.documentElement.classList.toggle('dark');
    setDark(!dark);
    localStorage.setItem('theme', dark ? 'light' : 'dark');
  };
  return (
    <button onClick={toggle} className="px-2 py-1 border rounded">
      {dark ? 'Light' : 'Dark'}
    </button>
  );
}
