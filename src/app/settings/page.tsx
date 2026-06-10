"use client";

import { useRef, useState } from "react";
import { motion } from "motion/react";
import { Download, RotateCcw, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormError } from "@/components/forms/form-error";
import { downloadTextFile } from "@/lib/download";
import { createExpensesCsv, createJsonBackup, parseJsonBackup } from "@/lib/export";
import { useCarStore } from "@/store/use-car-store";
import { useAuth } from "@/components/auth/auth-provider";

export default function SettingsPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState<string>();
  const {
    vehicles,
    expenses,
    reminders,
    documents,
    replaceData,
    resetData
  } = useCarStore();
  const { signOut } = useAuth();
  const data = { vehicles, expenses, reminders, documents };

  function exportCsv() {
    downloadTextFile("carcost-expenses.csv", createExpensesCsv(expenses, vehicles), "text/csv");
  }

  function exportBackup() {
    downloadTextFile(
      "carcost-backup.json",
      createJsonBackup(data),
      "application/json"
    );
  }

  async function importBackup(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setImportError(undefined);

    try {
      const text = await file.text();
      const backup = parseJsonBackup(text);

      if (
        !window.confirm(
          "Backup importieren? Alle aktuell gespeicherten Daten werden dabei ersetzt."
        )
      ) {
        return;
      }

      const result = await replaceData({
        vehicles: backup.vehicles,
        expenses: backup.expenses,
        reminders: backup.reminders,
        documents: backup.documents
      });

      if (result.error) {
        setImportError(result.error);
      }
    } catch (error) {
      setImportError(error instanceof Error ? error.message : "Backup konnte nicht gelesen werden.");
    } finally {
      event.target.value = "";
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-normal">Backup</h1>
        <p className="text-sm text-muted-foreground">
          Daten exportieren, aus einem Backup wiederherstellen oder gezielt zurücksetzen.
        </p>
      </div>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>CSV-Export</CardTitle>
            <CardDescription>Ausgaben für Excel, Numbers oder Steuerunterlagen.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full" onClick={exportCsv} disabled={expenses.length === 0}>
              <Download className="h-4 w-4" />
              Ausgaben exportieren
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>JSON-Backup</CardTitle>
            <CardDescription>Vollständige Sicherung deiner Garage-Daten.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full" onClick={exportBackup}>
              <Download className="h-4 w-4" />
              Backup laden
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Import</CardTitle>
            <CardDescription>Ein vorher exportiertes JSON-Backup wiederherstellen.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={importBackup}
            />
            <Button
              variant="secondary"
              className="w-full"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-4 w-4" />
              Backup importieren
            </Button>
            <FormError message={importError} />
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Datenspeicherung</CardTitle>
          <CardDescription>
            Fahrzeuge, Ausgaben, Termine und Dokument-Metadaten werden pro Nutzer in Supabase
            gespeichert und lokal zwischengespeichert.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Beim ersten Login werden vorhandene lokale Daten automatisch in dein Supabase-Konto
            übernommen. Die lokale Kopie dient danach als Cache für schnellere Ladezeiten.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => {
                if (
                  window.confirm(
                    "Alle Daten löschen? Dies entfernt deine Daten in Supabase und auf diesem Gerät."
                  )
                ) {
                  void resetData();
                }
              }}
            >
              <RotateCcw className="h-4 w-4" />
              Alle Daten löschen
            </Button>
            <Button variant="secondary" onClick={() => void signOut()}>
              Logout
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
