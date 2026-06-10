"use client";

import { useEffect } from "react";
import { AuthProvider, useAuth } from "@/components/auth/auth-provider";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import { useCarStore } from "@/store/use-car-store";

/**
 * Verbindet den Garage-Store mit Supabase, sobald ein User angemeldet ist,
 * und trennt ihn beim Logout wieder (lokaler Fallback-Modus).
 */
function GarageSyncBridge() {
  const { user } = useAuth();
  const userId = user?.id;

  useEffect(() => {
    const client = getSupabaseBrowserClient();
    const store = useCarStore.getState();

    if (client && userId) {
      void store.connectRemote(client, userId);
    } else {
      store.disconnectRemote();
    }
  }, [userId]);

  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const stored = localStorage.getItem("carcost-theme");
    const theme = stored ?? "dark";
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, []);

  return (
    <AuthProvider>
      <GarageSyncBridge />
      {children}
    </AuthProvider>
  );
}
