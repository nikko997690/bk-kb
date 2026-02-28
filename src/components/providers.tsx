"use client";

import React from "react";

export function Providers({ children }: { children: React.ReactNode }) {
  // Minimal providers wrapper. Expand (Theme, Session, Redux) as needed.
  return <>{children}</>;
}

export default Providers;
