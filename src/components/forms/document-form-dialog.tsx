"use client";

import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Edit, Plus, Upload } from "lucide-react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { FormError } from "@/components/forms/form-error";
import { documentSchema, type DocumentFormValues } from "@/schemas/document";
import { useCarStore } from "@/store/use-car-store";
import { documentTypeLabels, documentTypes, type VehicleDocument } from "@/types";

function toFormValues(document?: VehicleDocument, vehicleId?: string): DocumentFormValues {
  return {
    vehicleId: document?.vehicleId ?? vehicleId ?? "",
    type: document?.type ?? "invoice",
    title: document?.title ?? "",
    fileName: document?.fileName ?? "",
    fileSize: document?.fileSize,
    mimeType: document?.mimeType ?? "",
    expiresAt: document?.expiresAt ?? "",
    notes: document?.notes ?? ""
  };
}

export function DocumentFormDialog({
  document,
  vehicleId,
  trigger
}: {
  document?: VehicleDocument;
  vehicleId?: string;
  trigger?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [submitError, setSubmitError] = useState<string>();
  const vehicles = useCarStore((state) => state.vehicles);
  const addDocument = useCarStore((state) => state.addDocument);
  const updateDocument = useCarStore((state) => state.updateDocument);
  const effectiveVehicleId = useMemo(
    () => vehicleId ?? document?.vehicleId ?? vehicles[0]?.id ?? "",
    [document?.vehicleId, vehicleId, vehicles]
  );
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm<DocumentFormValues>({
    resolver: zodResolver(documentSchema),
    defaultValues: toFormValues(document, effectiveVehicleId)
  });

  useEffect(() => {
    if (open) {
      reset(toFormValues(document, effectiveVehicleId));
    }
  }, [document, effectiveVehicleId, open, reset]);

  function handleOpenChange(next: boolean) {
    setOpen(next);
    setSubmitError(undefined);
  }

  function onFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setValue("fileName", file.name);
    setValue("fileSize", file.size);
    setValue("mimeType", file.type || "application/octet-stream");
    setValue("title", file.name.replace(/\.[^.]+$/, ""), { shouldValidate: true });
  }

  async function onSubmit(values: DocumentFormValues) {
    setSubmitError(undefined);
    const result = document
      ? await updateDocument(document.id, values)
      : await addDocument(values);

    if (result.error) {
      setSubmitError(result.error);
      return;
    }

    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button>
            <Upload className="h-4 w-4" />
            Dokument
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{document ? "Dokument bearbeiten" : "Dokument ablegen"}</DialogTitle>
          <DialogDescription>Datei-Metadaten lokal speichern; Upload-Backend ist vorbereitet.</DialogDescription>
        </DialogHeader>
        <form className="grid gap-4" onSubmit={handleSubmit(onSubmit)}>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="vehicleId">Fahrzeug</Label>
              <Select id="vehicleId" disabled={Boolean(vehicleId)} {...register("vehicleId")}>
                {vehicles.map((vehicle) => (
                  <option key={vehicle.id} value={vehicle.id}>
                    {vehicle.make} {vehicle.model}
                  </option>
                ))}
              </Select>
              <FormError message={errors.vehicleId?.message} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="type">Typ</Label>
              <Select id="type" {...register("type")}>
                {documentTypes.map((type) => (
                  <option key={type} value={type}>
                    {documentTypeLabels[type]}
                  </option>
                ))}
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="file">Datei</Label>
            <Input id="file" type="file" onChange={onFileChange} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="title">Name</Label>
            <Input id="title" {...register("title")} />
            <FormError message={errors.title?.message} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="fileName">Dateiname</Label>
              <Input id="fileName" {...register("fileName")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="expiresAt">Gueltig bis</Label>
              <Input id="expiresAt" type="date" {...register("expiresAt")} />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Notiz</Label>
            <Textarea id="notes" {...register("notes")} />
          </div>
          <FormError message={submitError} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Abbrechen
            </Button>
            <Button type="submit" disabled={isSubmitting || vehicles.length === 0}>
              {document ? <Edit className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {isSubmitting ? "Speichert..." : "Speichern"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
