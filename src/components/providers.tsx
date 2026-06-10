"use client";

import { useEffect } from "react";
import { AuthProvider } from "@/components/auth/auth-provider";

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const stored = localStorage.getItem("carcost-theme");
    const theme = stored ?? "dark";
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, []);

  return <AuthProvider>{children}</AuthProvider>;
}
