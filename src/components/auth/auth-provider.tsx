"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";
import type { User } from "@supabase/supabase-js";
import { getSupabaseBrowserClient, getSupabaseEnvStatus } from "@/lib/supabase";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  configured: boolean;
  missingEnv: string[];
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (email: string, password: string) => Promise<{ error?: string; needsVerification?: boolean }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const envStatus = useMemo(() => getSupabaseEnvStatus(), []);
  const client = useMemo(() => getSupabaseBrowserClient(), []);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(envStatus.configured);

  useEffect(() => {
    if (!client) {
      queueMicrotask(() => setLoading(false));
      return;
    }

    let active = true;

    client.auth.getSession().then(({ data }) => {
      if (!active) {
        return;
      }

      setUser(data.session?.user ?? null);
      setLoading(false);
    });

    const {
      data: { subscription }
    } = client.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [client]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      if (!client) {
        return { error: "Supabase ist noch nicht konfiguriert." };
      }

      const { error } = await client.auth.signInWithPassword({ email, password });
      return { error: error?.message };
    },
    [client]
  );

  const signUp = useCallback(
    async (email: string, password: string) => {
      if (!client) {
        return { error: "Supabase ist noch nicht konfiguriert." };
      }

      const { data, error } = await client.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo:
            typeof window !== "undefined" ? `${window.location.origin}/` : undefined
        }
      });

      return {
        error: error?.message,
        needsVerification: Boolean(data.user && !data.session)
      };
    },
    [client]
  );

  const signOut = useCallback(async () => {
    await client?.auth.signOut();
  }, [client]);

  const value: AuthContextValue = {
    user,
    loading,
    configured: envStatus.configured,
    missingEnv: envStatus.missing,
    signIn,
    signUp,
    signOut
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}

