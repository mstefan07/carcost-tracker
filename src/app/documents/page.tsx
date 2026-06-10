"use client";

import { useMemo } from "react";
import { motion } from "motion/react";
import { Edit, FileText, Trash2, Upload } from "lucide-react";
import { DocumentFormDialog } from "@/components/forms/document-form-dialog";
import { EmptyState } from "@/components/empty-state";
import { LoadingState } from "@/components/loading-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { documentTypeLabels } from "@/types";
import { formatDate, formatNumber, getVehicleLabel } from "@/lib/utils";
import { useCarStore } from "@/store/use-car-store";

export default function DocumentsPage() {
  const { vehicles, documents, deleteDocument, status } = useCarStore();
  const vehicleMap = useMemo(() => new Map(vehicles.map((vehicle) => [vehicle.id, vehicle])), [
    vehicles
  ]);
  const sortedDocuments = useMemo(
    () =>
      [...documents].sort(
        (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
      ),
    [documents]
  );

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-normal">Dokumente</h1>
          <p className="text-sm text-muted-foreground">
            Upload-Struktur mit lokalen Datei-Metadaten für Rechnungen, HU und Versicherung.
          </p>
        </div>
        <DocumentFormDialog />
      </div>

      {sortedDocuments.length === 0 && status === "loading" ? (
        <LoadingState label="Dokumente werden aus Supabase geladen..." />
      ) : sortedDocuments.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="Keine Dokumente"
          description="Lege Rechnungen, HU-Berichte oder Versicherungsunterlagen als vorbereitete Upload-Metadaten ab."
          action={<DocumentFormDialog />}
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {sortedDocuments.map((document) => (
            <Card key={document.id}>
              <CardContent className="space-y-4 pt-4 sm:pt-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Badge variant="info">{documentTypeLabels[document.type]}</Badge>
                    <h2 className="mt-3 truncate text-base font-semibold">{document.title}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {getVehicleLabel(vehicleMap.get(document.vehicleId))}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <DocumentFormDialog
                      document={document}
                      trigger={
                        <Button size="icon" variant="ghost" aria-label="Dokument bearbeiten">
                          <Edit className="h-4 w-4" />
                        </Button>
                      }
                    />
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label="Dokument löschen"
                      onClick={() => void deleteDocument(document.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="rounded-md bg-muted p-3 text-sm text-muted-foreground">
                  <p className="truncate font-medium text-foreground">
                    {document.fileName ?? "Noch keine Datei gewählt"}
                  </p>
                  <p className="mt-1">
                    {document.fileSize ? `${formatNumber(document.fileSize / 1024, 1)} KB` : "Keine Größe"} ·{" "}
                    {document.mimeType ?? "Kein MIME-Typ"}
                  </p>
                  <p className="mt-1">Erfasst am {formatDate(document.uploadedAt.slice(0, 10))}</p>
                  {document.expiresAt ? <p>Gültig bis {formatDate(document.expiresAt)}</p> : null}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Card>
        <CardContent className="flex flex-col gap-3 pt-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:pt-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-accent text-accent-foreground">
            <Upload className="h-5 w-5" />
          </div>
          <p>
            Dateien werden im MVP nicht auf einen Server geladen. Gespeichert werden Name, Typ,
            Größe, MIME-Typ und Fahrzeugzuordnung. Damit ist die spätere Upload-Anbindung vorbereitet.
          </p>
        </CardContent>
      </Card>
    </motion.div>
  );
}

