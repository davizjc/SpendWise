"use client"

import { create } from "zustand"
import { getCurrentMonth } from "./utils"

interface AppStore {
  addSheetOpen: boolean
  selectedMonth: string
  txFilter: "all" | "income" | "expense"
  setAddSheetOpen: (open: boolean) => void
  setSelectedMonth: (month: string) => void
  setTxFilter: (filter: "all" | "income" | "expense") => void
}

export const useAppStore = create<AppStore>((set) => ({
  addSheetOpen: false,
  selectedMonth: getCurrentMonth(),
  txFilter: "all",
  setAddSheetOpen: (open) => set({ addSheetOpen: open }),
  setSelectedMonth: (month) => set({ selectedMonth: month }),
  setTxFilter: (filter) => set({ txFilter: filter }),
}))
