"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { CarCostData, Expense, Reminder, Vehicle, VehicleDocument } from "@/types";
import { createId, toDateInputValue } from "@/lib/utils";
import { generateVehicleImagePrompt, getVehicleImage } from "@/lib/vehicle-image-service";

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

interface CarStore extends CarCostData {
  addVehicle: (vehicle: VehicleInput) => void;
  updateVehicle: (id: string, vehicle: VehicleInput) => void;
  deleteVehicle: (id: string) => void;
  addExpense: (expense: ExpenseInput) => void;
  updateExpense: (id: string, expense: ExpenseInput) => void;
  deleteExpense: (id: string) => void;
  addReminder: (reminder: ReminderInput) => void;
  updateReminder: (id: string, reminder: ReminderInput) => void;
  deleteReminder: (id: string) => void;
  markReminderDone: (id: string) => void;
  reopenReminder: (id: string) => void;
  addDocument: (document: DocumentInput) => void;
  updateDocument: (id: string, document: DocumentInput) => void;
  deleteDocument: (id: string) => void;
  replaceData: (data: CarCostData) => void;
  resetLocalData: () => void;
}

const emptyData: CarCostData = {
  vehicles: [],
  expenses: [],
  reminders: [],
  documents: []
};

export const useCarStore = create<CarStore>()(
  persist(
    (set) => ({
      ...emptyData,
      addVehicle: (vehicle) =>
        set((state) => {
          const now = new Date().toISOString();
          const prompt = generateVehicleImagePrompt(vehicle);
          const image = getVehicleImage({ ...vehicle, imagePrompt: prompt });

          return {
            vehicles: [
              ...state.vehicles,
              {
                ...vehicle,
                initialOdometerKm: vehicle.initialOdometerKm ?? vehicle.currentOdometerKm,
                id: createId("vehicle"),
                imagePrompt: prompt,
                imageStatus: image.status,
                imageNote: image.note,
                createdAt: now,
                updatedAt: now
              }
            ]
          };
        }),
      updateVehicle: (id, vehicle) =>
        set((state) => {
          const prompt = generateVehicleImagePrompt(vehicle);
          const image = getVehicleImage({ ...vehicle, imagePrompt: prompt });

          return {
            vehicles: state.vehicles.map((item) =>
              item.id === id
                ? {
                    ...item,
                    ...vehicle,
                    id,
                    initialOdometerKm: item.initialOdometerKm ?? vehicle.currentOdometerKm,
                    imagePrompt: prompt,
                    imageStatus: image.status,
                    imageNote: image.note,
                    updatedAt: new Date().toISOString()
                  }
                : item
            )
          };
        }),
      deleteVehicle: (id) =>
        set((state) => ({
          vehicles: state.vehicles.filter((vehicle) => vehicle.id !== id),
          expenses: state.expenses.filter((expense) => expense.vehicleId !== id),
          reminders: state.reminders.filter((reminder) => reminder.vehicleId !== id),
          documents: state.documents.filter((document) => document.vehicleId !== id)
        })),
      addExpense: (expense) =>
        set((state) => {
          const now = new Date().toISOString();

          return {
            expenses: [
              ...state.expenses,
              { ...expense, id: createId("expense"), createdAt: now, updatedAt: now }
            ]
          };
        }),
      updateExpense: (id, expense) =>
        set((state) => ({
          expenses: state.expenses.map((item) =>
            item.id === id
              ? { ...item, ...expense, id, updatedAt: new Date().toISOString() }
              : item
          )
        })),
      deleteExpense: (id) =>
        set((state) => ({
          expenses: state.expenses.filter((expense) => expense.id !== id)
        })),
      addReminder: (reminder) =>
        set((state) => {
          const now = new Date().toISOString();

          return {
            reminders: [
              ...state.reminders,
              { ...reminder, id: createId("reminder"), createdAt: now, updatedAt: now }
            ]
          };
        }),
      updateReminder: (id, reminder) =>
        set((state) => ({
          reminders: state.reminders.map((item) =>
            item.id === id
              ? {
                  ...item,
                  ...reminder,
                  id,
                  completedAt: reminder.completedAt ?? item.completedAt,
                  updatedAt: new Date().toISOString()
                }
              : item
          )
        })),
      deleteReminder: (id) =>
        set((state) => ({
          reminders: state.reminders.filter((reminder) => reminder.id !== id)
        })),
      markReminderDone: (id) =>
        set((state) => ({
          reminders: state.reminders.map((reminder) =>
            reminder.id === id
              ? {
                  ...reminder,
                  completedAt: toDateInputValue(),
                  updatedAt: new Date().toISOString()
                }
              : reminder
          )
        })),
      reopenReminder: (id) =>
        set((state) => ({
          reminders: state.reminders.map((reminder) =>
            reminder.id === id
              ? { ...reminder, completedAt: undefined, updatedAt: new Date().toISOString() }
              : reminder
          )
        })),
      addDocument: (document) =>
        set((state) => ({
          documents: [
            ...state.documents,
            { ...document, id: createId("document"), uploadedAt: new Date().toISOString() }
          ]
        })),
      updateDocument: (id, document) =>
        set((state) => ({
          documents: state.documents.map((item) =>
            item.id === id ? { ...document, id, uploadedAt: item.uploadedAt } : item
          )
        })),
      deleteDocument: (id) =>
        set((state) => ({
          documents: state.documents.filter((document) => document.id !== id)
        })),
      replaceData: (data) => set(data),
      resetLocalData: () => set(emptyData)
    }),
    {
      name: "carcost-tracker-v2",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        vehicles: state.vehicles,
        expenses: state.expenses,
        reminders: state.reminders,
        documents: state.documents
      })
    }
  )
);
