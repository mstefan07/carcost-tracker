"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { CarCostData, Expense, Reminder, Vehicle, VehicleDocument } from "@/types";
import { createUuid, toDateInputValue } from "@/lib/utils";
import { generateVehicleImagePrompt, getVehicleImage } from "@/lib/vehicle-image-service";
import { hasGarageData, remapDataIds } from "@/lib/data/garage-migration";
import {
  clearGarageData,
  deleteDocumentRow,
  deleteExpenseRow,
  deleteReminderRow,
  deleteVehicleRow,
  fetchGarageData,
  insertDocumentRow,
  insertExpenseRow,
  insertReminderRow,
  insertVehicleRow,
  pushGarageData,
  replaceGarageData,
  updateDocumentRow,
  updateExpenseRow,
  updateReminderRow,
  updateVehicleRow,
  type RemoteGarageContext
} from "@/lib/data/garage-repository";

type VehicleInput = Omit<
  Vehicle,
  | "id"
  | "createdAt"
  | "updatedAt"
  | "initialOdometerKm"
  | "imagePrompt"
  | "imageStatus"
  | "imageNote"
> & { initialOdometerKm?: number };
type ExpenseInput = Omit<Expense, "id" | "createdAt" | "updatedAt">;
type ReminderInput = Omit<Reminder, "id" | "createdAt" | "updatedAt">;
type DocumentInput = Omit<VehicleDocument, "id" | "uploadedAt">;

export type GarageSyncStatus = "local" | "loading" | "ready" | "error";

export interface ActionResult {
  error?: string;
}

interface CarStore extends CarCostData {
  status: GarageSyncStatus;
  syncError?: string;
  /** User, dem die lokal zwischengespeicherten Daten zuletzt zugeordnet wurden. */
  localOwnerId?: string;
  connectRemote: (client: SupabaseClient, userId: string) => Promise<void>;
  disconnectRemote: () => void;
  retrySync: () => Promise<void>;
  addVehicle: (vehicle: VehicleInput) => Promise<ActionResult>;
  updateVehicle: (id: string, vehicle: VehicleInput) => Promise<ActionResult>;
  deleteVehicle: (id: string) => Promise<ActionResult>;
  addExpense: (expense: ExpenseInput) => Promise<ActionResult>;
  updateExpense: (id: string, expense: ExpenseInput) => Promise<ActionResult>;
  deleteExpense: (id: string) => Promise<ActionResult>;
  addReminder: (reminder: ReminderInput) => Promise<ActionResult>;
  updateReminder: (id: string, reminder: ReminderInput) => Promise<ActionResult>;
  deleteReminder: (id: string) => Promise<ActionResult>;
  markReminderDone: (id: string) => Promise<ActionResult>;
  reopenReminder: (id: string) => Promise<ActionResult>;
  addDocument: (document: DocumentInput) => Promise<ActionResult>;
  updateDocument: (id: string, document: DocumentInput) => Promise<ActionResult>;
  deleteDocument: (id: string) => Promise<ActionResult>;
  replaceData: (data: CarCostData) => Promise<ActionResult>;
  resetData: () => Promise<ActionResult>;
}

const emptyData: CarCostData = {
  vehicles: [],
  expenses: [],
  reminders: [],
  documents: []
};

/**
 * Aktiver Supabase-Kontext. Wird bewusst außerhalb des persistierten States
 * gehalten, damit weder Client noch User-ID in localStorage landen.
 */
let remoteCtx: RemoteGarageContext | null = null;

function toErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Unbekannter Fehler beim Supabase-Sync.";
}

/**
 * Führt die Remote-Operation aus, wenn ein Supabase-Kontext aktiv ist.
 * Gibt im Fehlerfall eine Meldung zurück; ohne Kontext läuft die App im
 * lokalen Fallback-Modus weiter.
 */
async function runRemote(
  operation: (ctx: RemoteGarageContext) => Promise<void>
): Promise<string | undefined> {
  if (!remoteCtx) {
    return undefined;
  }

  try {
    await operation(remoteCtx);
    return undefined;
  } catch (error) {
    return toErrorMessage(error);
  }
}

export const useCarStore = create<CarStore>()(
  persist(
    (set, get) => {
      async function applyWrite(
        operation: (ctx: RemoteGarageContext) => Promise<void>,
        update: (state: CarStore) => Partial<CarCostData>
      ): Promise<ActionResult> {
        const error = await runRemote(operation);

        if (error) {
          set({ syncError: error });
          return { error };
        }

        set((state) => ({ ...update(state), syncError: undefined }));
        return {};
      }

      return {
        ...emptyData,
        status: "local" as GarageSyncStatus,
        syncError: undefined,
        localOwnerId: undefined,

        connectRemote: async (client, userId) => {
          remoteCtx = { client, userId };
          set({ status: "loading", syncError: undefined });

          try {
            const ctx = remoteCtx;
            const remoteData = await fetchGarageData(ctx);

            if (remoteCtx?.userId !== userId) {
              return;
            }

            const state = get();
            const localData: CarCostData = {
              vehicles: state.vehicles,
              expenses: state.expenses,
              reminders: state.reminders,
              documents: state.documents
            };
            const canMigrateLocalData =
              !state.localOwnerId || state.localOwnerId === userId;

            if (!hasGarageData(remoteData) && hasGarageData(localData) && canMigrateLocalData) {
              const migrated = remapDataIds(localData);
              await pushGarageData(ctx, migrated);
              set({ ...migrated, status: "ready", localOwnerId: userId, syncError: undefined });
              return;
            }

            set({ ...remoteData, status: "ready", localOwnerId: userId, syncError: undefined });
          } catch (error) {
            if (remoteCtx?.userId === userId) {
              set({ status: "error", syncError: toErrorMessage(error) });
            }
          }
        },

        disconnectRemote: () => {
          remoteCtx = null;
          set({ status: "local", syncError: undefined });
        },

        retrySync: async () => {
          if (remoteCtx) {
            await get().connectRemote(remoteCtx.client, remoteCtx.userId);
          }
        },

        addVehicle: async (vehicle) => {
          const now = new Date().toISOString();
          const prompt = generateVehicleImagePrompt(vehicle);
          const image = getVehicleImage({ ...vehicle, imagePrompt: prompt });
          const newVehicle: Vehicle = {
            ...vehicle,
            id: createUuid(),
            userId: remoteCtx?.userId,
            initialOdometerKm: vehicle.initialOdometerKm ?? vehicle.currentOdometerKm,
            imagePrompt: prompt,
            imageStatus: image.status,
            imageNote: image.note,
            createdAt: now,
            updatedAt: now
          };

          return applyWrite(
            (ctx) => insertVehicleRow(ctx, newVehicle),
            (state) => ({ vehicles: [...state.vehicles, newVehicle] })
          );
        },

        updateVehicle: async (id, vehicle) => {
          const existing = get().vehicles.find((item) => item.id === id);

          if (!existing) {
            return { error: "Fahrzeug wurde nicht gefunden." };
          }

          const prompt = generateVehicleImagePrompt(vehicle);
          const image = getVehicleImage({ ...vehicle, imagePrompt: prompt });
          const updated: Vehicle = {
            ...existing,
            ...vehicle,
            id,
            initialOdometerKm: existing.initialOdometerKm ?? vehicle.currentOdometerKm,
            imagePrompt: prompt,
            imageStatus: image.status,
            imageNote: image.note,
            updatedAt: new Date().toISOString()
          };

          return applyWrite(
            (ctx) => updateVehicleRow(ctx, updated),
            (state) => ({
              vehicles: state.vehicles.map((item) => (item.id === id ? updated : item))
            })
          );
        },

        deleteVehicle: async (id) =>
          applyWrite(
            (ctx) => deleteVehicleRow(ctx, id),
            (state) => ({
              vehicles: state.vehicles.filter((vehicle) => vehicle.id !== id),
              expenses: state.expenses.filter((expense) => expense.vehicleId !== id),
              reminders: state.reminders.filter((reminder) => reminder.vehicleId !== id),
              documents: state.documents.filter((document) => document.vehicleId !== id)
            })
          ),

        addExpense: async (expense) => {
          const now = new Date().toISOString();
          const newExpense: Expense = {
            ...expense,
            id: createUuid(),
            userId: remoteCtx?.userId,
            createdAt: now,
            updatedAt: now
          };

          return applyWrite(
            (ctx) => insertExpenseRow(ctx, newExpense),
            (state) => ({ expenses: [...state.expenses, newExpense] })
          );
        },

        updateExpense: async (id, expense) => {
          const existing = get().expenses.find((item) => item.id === id);

          if (!existing) {
            return { error: "Ausgabe wurde nicht gefunden." };
          }

          const updated: Expense = {
            ...existing,
            ...expense,
            id,
            updatedAt: new Date().toISOString()
          };

          return applyWrite(
            (ctx) => updateExpenseRow(ctx, updated),
            (state) => ({
              expenses: state.expenses.map((item) => (item.id === id ? updated : item))
            })
          );
        },

        deleteExpense: async (id) =>
          applyWrite(
            (ctx) => deleteExpenseRow(ctx, id),
            (state) => ({ expenses: state.expenses.filter((expense) => expense.id !== id) })
          ),

        addReminder: async (reminder) => {
          const now = new Date().toISOString();
          const newReminder: Reminder = {
            ...reminder,
            id: createUuid(),
            userId: remoteCtx?.userId,
            createdAt: now,
            updatedAt: now
          };

          return applyWrite(
            (ctx) => insertReminderRow(ctx, newReminder),
            (state) => ({ reminders: [...state.reminders, newReminder] })
          );
        },

        updateReminder: async (id, reminder) => {
          const existing = get().reminders.find((item) => item.id === id);

          if (!existing) {
            return { error: "Termin wurde nicht gefunden." };
          }

          const updated: Reminder = {
            ...existing,
            ...reminder,
            id,
            completedAt: reminder.completedAt ?? existing.completedAt,
            updatedAt: new Date().toISOString()
          };

          return applyWrite(
            (ctx) => updateReminderRow(ctx, updated),
            (state) => ({
              reminders: state.reminders.map((item) => (item.id === id ? updated : item))
            })
          );
        },

        deleteReminder: async (id) =>
          applyWrite(
            (ctx) => deleteReminderRow(ctx, id),
            (state) => ({ reminders: state.reminders.filter((reminder) => reminder.id !== id) })
          ),

        markReminderDone: async (id) => {
          const existing = get().reminders.find((item) => item.id === id);

          if (!existing) {
            return { error: "Termin wurde nicht gefunden." };
          }

          const updated: Reminder = {
            ...existing,
            completedAt: toDateInputValue(),
            updatedAt: new Date().toISOString()
          };

          return applyWrite(
            (ctx) => updateReminderRow(ctx, updated),
            (state) => ({
              reminders: state.reminders.map((item) => (item.id === id ? updated : item))
            })
          );
        },

        reopenReminder: async (id) => {
          const existing = get().reminders.find((item) => item.id === id);

          if (!existing) {
            return { error: "Termin wurde nicht gefunden." };
          }

          const updated: Reminder = {
            ...existing,
            completedAt: undefined,
            updatedAt: new Date().toISOString()
          };

          return applyWrite(
            (ctx) => updateReminderRow(ctx, updated),
            (state) => ({
              reminders: state.reminders.map((item) => (item.id === id ? updated : item))
            })
          );
        },

        addDocument: async (document) => {
          const newDocument: VehicleDocument = {
            ...document,
            id: createUuid(),
            userId: remoteCtx?.userId,
            uploadedAt: new Date().toISOString()
          };

          return applyWrite(
            (ctx) => insertDocumentRow(ctx, newDocument),
            (state) => ({ documents: [...state.documents, newDocument] })
          );
        },

        updateDocument: async (id, document) => {
          const existing = get().documents.find((item) => item.id === id);

          if (!existing) {
            return { error: "Dokument wurde nicht gefunden." };
          }

          const updated: VehicleDocument = {
            ...existing,
            ...document,
            id,
            uploadedAt: existing.uploadedAt
          };

          return applyWrite(
            (ctx) => updateDocumentRow(ctx, updated),
            (state) => ({
              documents: state.documents.map((item) => (item.id === id ? updated : item))
            })
          );
        },

        deleteDocument: async (id) =>
          applyWrite(
            (ctx) => deleteDocumentRow(ctx, id),
            (state) => ({ documents: state.documents.filter((document) => document.id !== id) })
          ),

        replaceData: async (data) => {
          const remapped = remapDataIds(data);

          return applyWrite(
            (ctx) => replaceGarageData(ctx, remapped),
            () => remapped
          );
        },

        resetData: async () =>
          applyWrite(
            (ctx) => clearGarageData(ctx),
            () => emptyData
          )
      };
    },
    {
      name: "carcost-tracker-v2",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        vehicles: state.vehicles,
        expenses: state.expenses,
        reminders: state.reminders,
        documents: state.documents,
        localOwnerId: state.localOwnerId
      })
    }
  )
);
