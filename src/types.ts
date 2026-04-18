export type Role = 'admin' | 'store_keeper' | 'site_engineer';

export type Permission =
  | 'dashboard.view'
  | 'grn.view' | 'grn.create' | 'grn.edit' | 'grn.delete'
  | 'issue.view' | 'issue.create' | 'issue.edit' | 'issue.approve' | 'issue.delete'
  | 'stock.view'
  | 'adjustment.view' | 'adjustment.create' | 'adjustment.approve' | 'adjustment.delete'
  | 'masters.view' | 'masters.manage'
  | 'users.view' | 'users.manage'
  | 'reports.view'
  | 'settings.manage';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  projectIds: string[]; // [] means all projects
  active: boolean;
  createdAt: string;
}

export interface Project {
  id: string;
  name: string;
  code: string;
  location: string;
  active: boolean;
}

export interface Vendor {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  gstin: string;
  address: string;
  active: boolean;
}

export interface MasterItem {
  id: string;
  name: string;
}

export interface Material {
  id: string;
  name: string;
  category: string;      // references master list
  unit: string;          // references master list
  minStockLevel: number;
  unitRate: number;      // in INR
  hsnCode?: string;
  description?: string;
  active: boolean;
}

export type QualityStatus = 'Accepted' | 'Accepted with Remarks' | 'Rejected' | 'Hold';
export type YesNo = 'Yes' | 'No';
export type PackagingCondition = 'Good' | 'Damaged' | 'Partial Damage';
export type DeliveryStatus = 'On Time' | 'Late' | 'Early';

export interface GRNItem {
  id: string;
  materialId: string;
  orderedQty: number;
  receivedQty: number;
  acceptedQty: number;
  rejectedQty: number;
  unitRate: number;
  qualityStatus: QualityStatus;
  asPerSpec: YesNo;
  packagingCondition: PackagingCondition;
  damageFound: YesNo;
  expiryChecked: YesNo;
  issueType: string; // "None" or from list
  remarks?: string;
}

export interface GRN {
  id: string;           // GRN number, e.g. GRN-001
  date: string;
  vendorId: string;
  projectId: string;
  poNumber: string;
  deliveryStatus: DeliveryStatus;
  invoiceReceived: YesNo;
  checkedBy: string;
  verifiedBy: string;
  items: GRNItem[];
  remarks?: string;
  createdBy: string;
  createdAt: string;
}

export type ApprovalStatus = 'Pending' | 'Approved' | 'Rejected';
export type IssueFlag =
  | 'Normal Issue' | 'Short Issue' | 'Over Issue'
  | 'Unauthorized Request' | 'Emergency Issue';

export interface IssueItem {
  id: string;
  materialId: string;
  requestedQty: number;
  issuedQty: number;
  purpose: string;
  workArea: string;
  flag: IssueFlag;
  remarks?: string;
}

export interface IssueSlip {
  id: string;           // Issue slip number, e.g. ISS-001
  date: string;
  projectId: string;
  department: string;
  requestedBy: string;
  approvalStatus: ApprovalStatus;
  issuedBy: string;
  receivedBy: string;
  items: IssueItem[];
  remarks?: string;
  createdBy: string;
  createdAt: string;
}

export type AdjustmentType =
  | 'Physical Variance'
  | 'Damage / Loss'
  | 'Found / Excess'
  | 'Wastage'
  | 'Correction'
  | 'Transfer In'
  | 'Transfer Out'
  | 'Theft'
  | 'Other';

export interface StockAdjustment {
  id: string;            // ADJ-001 format
  date: string;
  projectId: string;
  materialId: string;
  type: AdjustmentType;
  delta: number;          // signed: negative reduces stock, positive adds
  systemCountAtEntry: number; // snapshot at time of request
  physicalCount?: number;     // optional — only for Physical Variance
  reason: string;
  approvalStatus: ApprovalStatus;
  requestedBy: string;
  approvedBy?: string;
  transferToProjectId?: string; // for Transfer Out
  remarks?: string;
  createdBy: string;
  createdAt: string;
}

export interface Settings {
  companyName: string;
  logoUrl: string;
  currency: string;
  currencySymbol: string;
  dateFormat: string;
  globalMinStockThreshold: number;
}
