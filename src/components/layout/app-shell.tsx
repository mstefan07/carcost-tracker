"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  CalendarClock,
  Car,
  FileText,
  Gauge,
  Moon,
  Plus,
  ReceiptText,
  Settings,
  LogOut,
  SunMedium
} from "lucide-react";
import { useMemo, useState } from "react";
import { AuthScreen, SupabaseSetupScreen } from "@/components/auth/auth-screen";
import { useAuth } from "@/components/auth/auth-provider";
import { ExpenseFormDialog } from "@/components/forms/expense-form-dialog";
import { SyncStatusBanner } from "@/components/sync-status-banner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Dashboard", short: "Home", icon: Gauge },
  { href: "/vehicles", label: "Meine Garage", short: "Garage", icon: Car },
  { href: "/expenses", label: "Ausgaben", short: "Kosten", icon: ReceiptText },
  { href: "/reminders", label: "Termine", short: "Termine", icon: CalendarClock },
  { href: "/documents", label: "Dokumente", short: "Docs", icon: FileText },
  { href: "/analytics", label: "Analysen", short: "Analyse", icon: BarChart3 },
  { href: "/settings", label: "Backup", short: "Backup", icon: Settings }
] as const;

function isActive(pathname: string, href: string) {
  if (href === "/") {
    return pathname === href;
  }

  return pathname.startsWith(href);
}

function usePageTitle(pathname: string) {
  return useMemo(() => navItems.find((item) => isActive(pathname, item.href))?.label ?? "CarCost", [
    pathname
  ]);
}

function ThemeToggle() {
  const [dark, setDark] = useState(() => {
    if (typeof window === "undefined") {
      return false;
    }

    const stored = localStorage.getItem("carcost-theme");
    return stored ? stored === "dark" : true;
  });

  function toggleTheme() {
    setDark((current) => {
      const next = !current;
      document.documentElement.classList.toggle("dark", next);
      localStorage.setItem("carcost-theme", next ? "dark" : "light");
      return next;
    });
  }

  return (
    <Button variant="outline" size="icon" onClick={toggleTheme} aria-label="Theme wechseln">
      {dark ? <SunMedium className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </Button>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const pageTitle = usePageTitle(pathname);
  const { configured, missingEnv, user, loading, signOut } = useAuth();

  if (!configured) {
    return <SupabaseSetupScreen missingEnv={missingEnv} />;
  }

  if (loading) {
    return (
      <main className="grid min-h-svh place-items-center bg-background">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-pulse rounded-lg bg-primary" />
          <p className="text-sm text-muted-foreground">Session wird geprüft...</p>
        </div>
      </main>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  return (
    <div className="min-h-svh">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 border-r bg-card/88 backdrop-blur-xl lg:flex lg:flex-col">
        <div className="flex h-20 items-center gap-3 px-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Car className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">CarCost</p>
            <h1 className="text-lg font-semibold">Tracker</h1>
          </div>
        </div>
        <nav className="flex flex-1 flex-col gap-1 px-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(pathname, item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t p-4">
          <p className="mb-3 truncate text-xs text-muted-foreground">{user.email}</p>
          <ExpenseFormDialog
            trigger={
              <Button className="w-full">
                <Plus className="h-4 w-4" />
                Ausgabe erfassen
              </Button>
            }
          />
          <Button variant="ghost" className="mt-2 w-full justify-start" onClick={() => void signOut()}>
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </aside>

      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-background/80 px-4 backdrop-blur-xl sm:px-6 lg:h-20">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
              CarCost Tracker
            </p>
            <h2 className="text-xl font-semibold tracking-normal">{pageTitle}</h2>
          </div>
          <ThemeToggle />
        </header>
        <main className="mx-auto w-full max-w-7xl px-4 py-5 pb-28 sm:px-6 lg:px-8 lg:pb-8">
          <SyncStatusBanner />
          {children}
        </main>
      </div>

      <ExpenseFormDialog
        trigger={
          <Button
            size="icon"
            className="fixed bottom-20 right-4 z-40 h-14 w-14 rounded-full shadow-lg shadow-primary/20 lg:hidden"
            aria-label="Ausgabe erfassen"
          >
            <Plus className="h-6 w-6" />
          </Button>
        }
      />

      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t bg-card/95 px-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-2 backdrop-blur-xl lg:hidden">
        {navItems.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const active = isActive(pathname, item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-w-0 flex-col items-center gap-1 rounded-md px-1 py-1.5 text-[0.68rem] font-medium transition-colors",
                active ? "bg-accent text-accent-foreground" : "text-muted-foreground"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="w-full truncate text-center">{item.short}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
