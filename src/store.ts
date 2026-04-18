import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type {
  Project, Vendor, Material, User, GRN, IssueSlip, MasterItem,
  Settings, Role, Permission, StockAdjustment,
} from '@/types';
import {
  seedProjects, seedVendors, seedMaterials, seedUsers, seedGRNs, seedIssues,
  seedCategories, seedUnits, seedWorkAreas, seedPurposes, seedDepartments, seedSettings,
  seedAdjustments,
} from '@/data/seed';
import { DEFAULT_ROLE_PERMISSIONS } from '@/lib/rbac';

interface AppState {
  currentUserId: string;
  setCurrentUser: (userId: string) => void;

  settings: Settings;
  setSettings: (s: Partial<Settings>) => void;

  rolePermissions: Record<Role, Permission[]>;
  setRolePermissions: (r: Record<Role, Permission[]>) => void;

  users: User[];
  upsertUser: (u: User) => void;
  deleteUser: (id: string) => void;

  projects: Project[];
  upsertProject: (p: Project) => void;
  deleteProject: (id: string) => void;

  vendors: Vendor[];
  upsertVendor: (v: Vendor) => void;
  deleteVendor: (id: string) => void;

  materials: Material[];
  upsertMaterial: (m: Material) => void;
  deleteMaterial: (id: string) => void;

  categories: MasterItem[];
  units: MasterItem[];
  workAreas: MasterItem[];
  purposes: MasterItem[];
  departments: MasterItem[];
  setMasterList: (
    key: 'categories' | 'units' | 'workAreas' | 'purposes' | 'departments',
    items: MasterItem[],
  ) => void;

  grns: GRN[];
  upsertGRN: (g: GRN) => void;
  deleteGRN: (id: string) => void;

  issues: IssueSlip[];
  upsertIssue: (i: IssueSlip) => void;
  deleteIssue: (id: string) => void;

  adjustments: StockAdjustment[];
  upsertAdjustment: (a: StockAdjustment) => void;
  deleteAdjustment: (id: string) => void;

  resetAll: () => void;
}

const initialState = {
  currentUserId: 'u-01',
  settings: seedSettings,
  rolePermissions: DEFAULT_ROLE_PERMISSIONS,
  users: seedUsers,
  projects: seedProjects,
  vendors: seedVendors,
  materials: seedMaterials,
  categories: seedCategories,
  units: seedUnits,
  workAreas: seedWorkAreas,
  purposes: seedPurposes,
  departments: seedDepartments,
  grns: seedGRNs,
  issues: seedIssues,
  adjustments: seedAdjustments,
};

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      ...initialState,

      setCurrentUser: (currentUserId) => set({ currentUserId }),
      setSettings: (s) => set((st) => ({ settings: { ...st.settings, ...s } })),
      setRolePermissions: (rolePermissions) => set({ rolePermissions }),

      upsertUser: (u) =>
        set((st) => {
          const idx = st.users.findIndex((x) => x.id === u.id);
          const users = idx >= 0 ? st.users.map((x, i) => (i === idx ? u : x)) : [...st.users, u];
          return { users };
        }),
      deleteUser: (id) => set((st) => ({ users: st.users.filter((u) => u.id !== id) })),

      upsertProject: (p) =>
        set((st) => {
          const idx = st.projects.findIndex((x) => x.id === p.id);
          const projects = idx >= 0 ? st.projects.map((x, i) => (i === idx ? p : x)) : [...st.projects, p];
          return { projects };
        }),
      deleteProject: (id) => set((st) => ({ projects: st.projects.filter((p) => p.id !== id) })),

      upsertVendor: (v) =>
        set((st) => {
          const idx = st.vendors.findIndex((x) => x.id === v.id);
          const vendors = idx >= 0 ? st.vendors.map((x, i) => (i === idx ? v : x)) : [...st.vendors, v];
          return { vendors };
        }),
      deleteVendor: (id) => set((st) => ({ vendors: st.vendors.filter((v) => v.id !== id) })),

      upsertMaterial: (m) =>
        set((st) => {
          const idx = st.materials.findIndex((x) => x.id === m.id);
          const materials = idx >= 0 ? st.materials.map((x, i) => (i === idx ? m : x)) : [...st.materials, m];
          return { materials };
        }),
      deleteMaterial: (id) => set((st) => ({ materials: st.materials.filter((m) => m.id !== id) })),

      setMasterList: (key, items) => set(() => ({ [key]: items } as any)),

      upsertGRN: (g) =>
        set((st) => {
          const idx = st.grns.findIndex((x) => x.id === g.id);
          const grns = idx >= 0 ? st.grns.map((x, i) => (i === idx ? g : x)) : [g, ...st.grns];
          return { grns };
        }),
      deleteGRN: (id) => set((st) => ({ grns: st.grns.filter((g) => g.id !== id) })),

      upsertIssue: (i) =>
        set((st) => {
          const idx = st.issues.findIndex((x) => x.id === i.id);
          const issues = idx >= 0 ? st.issues.map((x, k) => (k === idx ? i : x)) : [i, ...st.issues];
          return { issues };
        }),
      deleteIssue: (id) => set((st) => ({ issues: st.issues.filter((i) => i.id !== id) })),

      upsertAdjustment: (a) =>
        set((st) => {
          const idx = st.adjustments.findIndex((x) => x.id === a.id);
          const adjustments = idx >= 0 ? st.adjustments.map((x, k) => (k === idx ? a : x)) : [a, ...st.adjustments];
          return { adjustments };
        }),
      deleteAdjustment: (id) => set((st) => ({ adjustments: st.adjustments.filter((a) => a.id !== id) })),

      resetAll: () => set(initialState),
    }),
    {
      name: 'stockyard-state-v3',
      storage: createJSONStorage(() => localStorage),
    },
  ),
);

// ---------- Selectors / derived helpers ----------
export function useCurrentUser() {
  return useStore((s) => s.users.find((u) => u.id === s.currentUserId) ?? s.users[0]!);
}

export interface StockRow {
  materialId: string;
  materialName: string;
  category: string;
  unit: string;
  totalOrdered: number;
  totalReceived: number;
  totalAccepted: number;
  totalRejected: number;
  totalIssued: number;
  totalAdjustments: number;   // sum of approved deltas (can be negative)
  currentStock: number;
  minStockLevel: number;
  stockAlert: 'OK' | 'LOW STOCK' | 'OUT';
  value: number;
  unitRate: number;
}

export function computeStock(
  materials: Material[],
  grns: GRN[],
  issues: IssueSlip[],
  adjustments: StockAdjustment[],
  projectId?: string,
): StockRow[] {
  const filteredGrns = projectId ? grns.filter((g) => g.projectId === projectId) : grns;
  const filteredIssues = projectId ? issues.filter((i) => i.projectId === projectId) : issues;
  const filteredAdj = projectId ? adjustments.filter((a) => a.projectId === projectId) : adjustments;

  return materials.map((m) => {
    let totalOrdered = 0, totalReceived = 0, totalAccepted = 0, totalRejected = 0, totalIssued = 0, totalAdjustments = 0;
    for (const g of filteredGrns) {
      for (const it of g.items) {
        if (it.materialId !== m.id) continue;
        totalOrdered += it.orderedQty;
        totalReceived += it.receivedQty;
        totalAccepted += it.acceptedQty;
        totalRejected += it.rejectedQty;
      }
    }
    for (const i of filteredIssues) {
      if (i.approvalStatus === 'Rejected') continue;
      for (const it of i.items) {
        if (it.materialId !== m.id) continue;
        totalIssued += it.issuedQty;
      }
    }
    for (const a of filteredAdj) {
      if (a.materialId !== m.id) continue;
      if (a.approvalStatus !== 'Approved') continue;
      totalAdjustments += a.delta;
    }
    const currentStock = totalAccepted - totalIssued + totalAdjustments;
    const stockAlert: StockRow['stockAlert'] =
      currentStock <= 0 ? 'OUT' : currentStock < m.minStockLevel ? 'LOW STOCK' : 'OK';
    return {
      materialId: m.id,
      materialName: m.name,
      category: m.category,
      unit: m.unit,
      totalOrdered, totalReceived, totalAccepted, totalRejected, totalIssued, totalAdjustments,
      currentStock,
      minStockLevel: m.minStockLevel,
      stockAlert,
      value: currentStock * m.unitRate,
      unitRate: m.unitRate,
    };
  });
}
