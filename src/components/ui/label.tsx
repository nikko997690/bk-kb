import React from "react";

export function Label({ children, htmlFor, className = "" }: { children: React.ReactNode; htmlFor?: string; className?: string }) {
  return (
    <label htmlFor={htmlFor} className={`block text-sm font-medium text-slate-200 ${className}`}>
      {children}
    </label>
  );
}

export default Label;
