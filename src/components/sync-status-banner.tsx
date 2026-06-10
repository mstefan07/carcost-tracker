"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCarStore } from "@/store/use-car-store";

/**
 * Zeigt Supabase-Sync-Fehler global an. Bei einem fehlgeschlagenen
 * Initial-Load kann der Sync direkt neu gestartet werden.
 */
export function SyncStatusBanner() {
  const status = useCarStore((state) => state.status);
  const syncError = useCarStore((state) => state.syncError);
  const retrySync = useCarStore((state) => state.retrySync);

  if (!syncError) {
    return null;
  }

  return (
    <div
      role="alert"
      className="mb-5 flex flex-col gap-3 rounded-md border border-destructive/40 bg-destructive/10 p-4 text-sm sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex min-w-0 items-start gap-3">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden />
        <div className="min-w-0">
          <p className="font-medium text-destructive">Supabase-Sync fehlgeschlagen</p>
          <p className="mt-0.5 break-words text-muted-foreground">{syncError}</p>
        </div>
      </div>
      {status === "error" ? (
        <Button variant="outline" size="sm" onClick={() => void retrySync()}>
          <RefreshCw className="h-4 w-4" />
          Erneut laden
        </Button>
      ) : null}
    </div>
  );
}
