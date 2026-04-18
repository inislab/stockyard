import type {
  Project, Vendor, Material, User, GRN, IssueSlip, MasterItem, Settings,
  GRNItem, IssueItem, IssueFlag, ApprovalStatus, StockAdjustment, AdjustmentType,
} from '@/types';

// ---------- Masters (editable via UI) ----------
export const seedCategories: MasterItem[] = [
  'Cement', 'Steel', 'Sand', 'Aggregate', 'Bricks/Blocks',
  'Electrical', 'Plumbing', 'Paint', 'Tiles', 'Woodwork',
  'Hardware', 'Waterproofing', 'Other',
].map((n) => ({ id: `cat-${n.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, name: n }));

export const seedUnits: MasterItem[] = [
  'Bags', 'Kg', 'Ton', 'Cft', 'Nos', 'Bundles',
  'Meters', 'Liters', 'Sqft', 'Box', 'Roll',
].map((n) => ({ id: `unit-${n.toLowerCase()}`, name: n }));

export const seedWorkAreas: MasterItem[] = [
  'Block A', 'Block B', 'Block C', 'Basement', 'Ground Floor',
  'First Floor', 'Second Floor', 'Third Floor', 'External Works', 'Store', 'Other',
].map((n, i) => ({ id: `wa-${i}`, name: n }));

export const seedPurposes: MasterItem[] = [
  'Foundation', 'Column Work', 'Slab Work', 'Masonry', 'Plumbing',
  'Electrical', 'Finishing', 'Painting', 'Road Work', 'General Use',
].map((n, i) => ({ id: `purpose-${i}`, name: n }));

export const seedDepartments: MasterItem[] = [
  'Construction', 'Plumbing', 'Electrical', 'Finishing', 'Civil', 'MEP', 'Site Office',
].map((n, i) => ({ id: `dept-${i}`, name: n }));

// ---------- Projects ----------
export const seedProjects: Project[] = [
  { id: 'proj-altisium', name: 'Altisium', code: 'ALT', location: 'Sector 21, Gurugram', active: true },
  { id: 'proj-irise2', name: 'Irise 2.0', code: 'IR2', location: 'Whitefield, Bengaluru', active: true },
  { id: 'proj-btwoods', name: 'Beyond the Woods', code: 'BTW', location: 'Sarjapur Road, Bengaluru', active: true },
  { id: 'proj-bridgetown', name: 'Mahaan Bridgetown', code: 'MBT', location: 'Hinjawadi, Pune', active: true },
];

// ---------- Vendors ----------
export const seedVendors: Vendor[] = [
  { id: 'v-01', name: 'UltraTech Distributors', contactPerson: 'Rakesh Sharma', phone: '+91 98200 11223', gstin: '27AAACU1234A1Z5', address: 'Kurla Industrial Estate, Mumbai', active: true },
  { id: 'v-02', name: 'Tata Steel Depot', contactPerson: 'Sunil Kulkarni', phone: '+91 98220 44567', gstin: '27AAACT5678B1ZK', address: 'Bhiwandi, Thane', active: true },
  { id: 'v-03', name: 'Heritage Aggregates', contactPerson: 'Manoj Patil', phone: '+91 90288 33445', gstin: '27HRTAG9988C1Z2', address: 'Pen, Raigad', active: true },
  { id: 'v-04', name: 'Jaquar Trade Center', contactPerson: 'Vivek Menon', phone: '+91 98400 55678', gstin: '33JQRMR1122D1Z9', address: 'Velachery, Chennai', active: true },
  { id: 'v-05', name: 'Finolex Cables & Pipes', contactPerson: 'Deepak Joshi', phone: '+91 91588 77889', gstin: '27FCPLM3344E1Z1', address: 'Ranjangaon MIDC, Pune', active: true },
  { id: 'v-06', name: 'Asian Paints Dealer', contactPerson: 'Sanjay Iyer', phone: '+91 98450 22112', gstin: '29ASNPD5566F1Z3', address: 'Rajajinagar, Bengaluru', active: true },
  { id: 'v-07', name: 'Kajaria Tiles Gallery', contactPerson: 'Nikhil Agarwal', phone: '+91 98710 66778', gstin: '07KJRTG7788G1ZP', address: 'Okhla, New Delhi', active: true },
  { id: 'v-08', name: 'Ramco Super Cement', contactPerson: 'Karthik Ramanan', phone: '+91 98840 99001', gstin: '33RMCSC9900H1ZQ', address: 'Rajapalayam, Tamil Nadu', active: true },
  { id: 'v-09', name: 'Havells Electricals', contactPerson: 'Rohit Bansal', phone: '+91 99100 33221', gstin: '06HVLEL1111I1ZB', address: 'Noida Phase II', active: true },
  { id: 'v-10', name: 'Saint-Gobain Glass Hub', contactPerson: 'Aditya Rao', phone: '+91 98201 44556', gstin: '27SGBGH2222J1Z4', address: 'Taloja MIDC, Navi Mumbai', active: true },
];

// ---------- Users ----------
export const seedUsers: User[] = [
  { id: 'u-01', name: 'Arjun Mehta', email: 'arjun.mehta@mahaanrealty.com', role: 'admin', projectIds: [], active: true, createdAt: '2026-01-05T09:00:00Z' },
  { id: 'u-02', name: 'Ravi Kumar', email: 'ravi.kumar@mahaanrealty.com', role: 'store_keeper', projectIds: ['proj-altisium', 'proj-bridgetown'], active: true, createdAt: '2026-01-08T09:00:00Z' },
  { id: 'u-03', name: 'Kiran Desai', email: 'kiran.desai@mahaanrealty.com', role: 'store_keeper', projectIds: ['proj-irise2', 'proj-btwoods'], active: true, createdAt: '2026-01-10T09:00:00Z' },
  { id: 'u-04', name: 'Suresh Nair', email: 'suresh.nair@mahaanrealty.com', role: 'site_engineer', projectIds: ['proj-altisium'], active: true, createdAt: '2026-01-12T09:00:00Z' },
  { id: 'u-05', name: 'Anjali Pawar', email: 'anjali.pawar@mahaanrealty.com', role: 'site_engineer', projectIds: ['proj-irise2'], active: true, createdAt: '2026-01-14T09:00:00Z' },
  { id: 'u-06', name: 'Manish Verma', email: 'manish.verma@mahaanrealty.com', role: 'site_engineer', projectIds: ['proj-btwoods'], active: true, createdAt: '2026-01-16T09:00:00Z' },
  { id: 'u-07', name: 'Priya Shetty', email: 'priya.shetty@mahaanrealty.com', role: 'site_engineer', projectIds: ['proj-bridgetown'], active: true, createdAt: '2026-01-18T09:00:00Z' },
];

// ---------- Materials (30 realistic construction items) ----------
export const seedMaterials: Material[] = [
  { id: 'm-001', name: 'Cement OPC 53 Grade', category: 'Cement', unit: 'Bags', minStockLevel: 200, unitRate: 420, hsnCode: '2523', active: true },
  { id: 'm-002', name: 'Cement PPC', category: 'Cement', unit: 'Bags', minStockLevel: 150, unitRate: 390, hsnCode: '2523', active: true },
  { id: 'm-003', name: 'White Cement', category: 'Cement', unit: 'Bags', minStockLevel: 20, unitRate: 1050, hsnCode: '2523', active: true },
  { id: 'm-004', name: 'TMT Steel Bar 8mm', category: 'Steel', unit: 'Kg', minStockLevel: 2000, unitRate: 61, hsnCode: '7214', active: true },
  { id: 'm-005', name: 'TMT Steel Bar 10mm', category: 'Steel', unit: 'Kg', minStockLevel: 3000, unitRate: 61.5, hsnCode: '7214', active: true },
  { id: 'm-006', name: 'TMT Steel Bar 12mm', category: 'Steel', unit: 'Kg', minStockLevel: 5000, unitRate: 62, hsnCode: '7214', active: true },
  { id: 'm-007', name: 'TMT Steel Bar 16mm', category: 'Steel', unit: 'Kg', minStockLevel: 3000, unitRate: 62.5, hsnCode: '7214', active: true },
  { id: 'm-008', name: 'TMT Steel Bar 20mm', category: 'Steel', unit: 'Kg', minStockLevel: 2000, unitRate: 63, hsnCode: '7214', active: true },
  { id: 'm-009', name: 'Binding Wire 18 SWG', category: 'Steel', unit: 'Kg', minStockLevel: 100, unitRate: 85, hsnCode: '7217', active: true },
  { id: 'm-010', name: 'M-Sand', category: 'Sand', unit: 'Cft', minStockLevel: 1000, unitRate: 62, hsnCode: '2505', active: true },
  { id: 'm-011', name: 'River Sand', category: 'Sand', unit: 'Cft', minStockLevel: 800, unitRate: 78, hsnCode: '2505', active: true },
  { id: 'm-012', name: 'Plastering Sand', category: 'Sand', unit: 'Cft', minStockLevel: 500, unitRate: 74, hsnCode: '2505', active: true },
  { id: 'm-013', name: '20mm Aggregate', category: 'Aggregate', unit: 'Cft', minStockLevel: 1000, unitRate: 55, hsnCode: '2517', active: true },
  { id: 'm-014', name: '40mm Aggregate', category: 'Aggregate', unit: 'Cft', minStockLevel: 800, unitRate: 54, hsnCode: '2517', active: true },
  { id: 'm-015', name: 'Red Clay Bricks', category: 'Bricks/Blocks', unit: 'Nos', minStockLevel: 5000, unitRate: 9, hsnCode: '6904', active: true },
  { id: 'm-016', name: 'AAC Block 600x200x100', category: 'Bricks/Blocks', unit: 'Nos', minStockLevel: 2000, unitRate: 52, hsnCode: '6810', active: true },
  { id: 'm-017', name: 'Solid Concrete Block 8"', category: 'Bricks/Blocks', unit: 'Nos', minStockLevel: 2000, unitRate: 42, hsnCode: '6810', active: true },
  { id: 'm-018', name: 'PVC Conduit Pipe 25mm', category: 'Electrical', unit: 'Meters', minStockLevel: 500, unitRate: 38, hsnCode: '3917', active: true },
  { id: 'm-019', name: 'Copper Wire 1.5 sqmm', category: 'Electrical', unit: 'Meters', minStockLevel: 800, unitRate: 22, hsnCode: '8544', active: true },
  { id: 'm-020', name: 'Copper Wire 2.5 sqmm', category: 'Electrical', unit: 'Meters', minStockLevel: 600, unitRate: 32, hsnCode: '8544', active: true },
  { id: 'm-021', name: 'MCB Single Pole 16A', category: 'Electrical', unit: 'Nos', minStockLevel: 40, unitRate: 165, hsnCode: '8536', active: true },
  { id: 'm-022', name: 'CPVC Pipe 1 inch', category: 'Plumbing', unit: 'Meters', minStockLevel: 300, unitRate: 120, hsnCode: '3917', active: true },
  { id: 'm-023', name: 'PVC Pipe 4 inch', category: 'Plumbing', unit: 'Meters', minStockLevel: 100, unitRate: 180, hsnCode: '3917', active: true },
  { id: 'm-024', name: 'Bib Tap Chrome', category: 'Plumbing', unit: 'Nos', minStockLevel: 30, unitRate: 420, hsnCode: '8481', active: true },
  { id: 'm-025', name: 'Emulsion Paint Interior', category: 'Paint', unit: 'Liters', minStockLevel: 100, unitRate: 285, hsnCode: '3209', active: true },
  { id: 'm-026', name: 'Exterior Weatherproof Paint', category: 'Paint', unit: 'Liters', minStockLevel: 80, unitRate: 395, hsnCode: '3209', active: true },
  { id: 'm-027', name: 'Vitrified Floor Tile 2x2', category: 'Tiles', unit: 'Sqft', minStockLevel: 500, unitRate: 68, hsnCode: '6907', active: true },
  { id: 'm-028', name: 'Ceramic Wall Tile', category: 'Tiles', unit: 'Sqft', minStockLevel: 400, unitRate: 42, hsnCode: '6907', active: true },
  { id: 'm-029', name: 'Waterproofing Compound', category: 'Waterproofing', unit: 'Liters', minStockLevel: 80, unitRate: 240, hsnCode: '3824', active: true },
  { id: 'm-030', name: 'Nails 2 inch', category: 'Hardware', unit: 'Kg', minStockLevel: 30, unitRate: 110, hsnCode: '7317', active: true },
];

// ---------- Helper to generate GRNs and Issues ----------
function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(9 + (n % 8), (n * 7) % 60, 0, 0);
  return d.toISOString();
}

const rnd = (seed: number) => {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
};
const r = rnd(42);
const pick = <T,>(arr: T[]) => arr[Math.floor(r() * arr.length)]!;
const pickRange = (min: number, max: number) => Math.round(min + r() * (max - min));

// ---------- GRNs (50) ----------
// Target received quantity per material (tuned so current stock stays positive and realistic)
function targetOrderQty(mat: Material): number {
  const unit = mat.unit;
  if (unit === 'Kg') return pickRange(800, 3500);
  if (unit === 'Bags') return pickRange(150, 800);
  if (unit === 'Nos') return pickRange(300, 2500);
  if (unit === 'Cft') return pickRange(300, 1200);
  if (unit === 'Meters') return pickRange(200, 900);
  if (unit === 'Liters') return pickRange(80, 400);
  if (unit === 'Sqft') return pickRange(200, 800);
  return pickRange(50, 400);
}

function buildGRNs(): GRN[] {
  const grns: GRN[] = [];
  const vendorIds = seedVendors.map((v) => v.id);
  const projectIds = seedProjects.map((p) => p.id);
  const checkers = ['Ravi Kumar', 'Kiran Desai'];
  const verifiers = ['Arjun Mehta', 'Kiran Desai', 'Ravi Kumar'];

  // Ensure each material gets GRN receipts over time. Loop materials round-robin across GRNs.
  const matQueue: Material[] = [];
  for (let k = 0; k < 3; k++) {
    for (const m of seedMaterials) matQueue.push(m);
  }
  // Shuffle
  for (let k = matQueue.length - 1; k > 0; k--) {
    const j = Math.floor(r() * (k + 1));
    [matQueue[k], matQueue[j]] = [matQueue[j]!, matQueue[k]!];
  }
  let mIdx = 0;

  for (let i = 1; i <= 50; i++) {
    const ageDays = 90 - Math.floor((i / 50) * 85);
    const numItems = 1 + Math.floor(r() * 3);
    const items: GRNItem[] = [];
    for (let j = 0; j < numItems; j++) {
      const mat = matQueue[mIdx++ % matQueue.length]!;
      const ordered = targetOrderQty(mat);
      const receivedFrac = r() < 0.15 ? 0.9 : 1; // 15% short
      const received = Math.floor(ordered * receivedFrac);
      const rejectedFrac = r() < 0.2 ? r() * 0.08 : 0; // 20% have small rejection
      const rejected = Math.floor(received * rejectedFrac);
      const accepted = received - rejected;
      items.push({
        id: `grn-item-${i}-${j}`,
        materialId: mat.id,
        orderedQty: ordered,
        receivedQty: received,
        acceptedQty: accepted,
        rejectedQty: rejected,
        unitRate: mat.unitRate,
        qualityStatus: rejected > 0 ? (received < ordered ? 'Accepted with Remarks' : 'Accepted with Remarks') : 'Accepted',
        asPerSpec: rejected > 0 ? 'No' : 'Yes',
        packagingCondition: rejected > 0 ? (r() < 0.5 ? 'Partial Damage' : 'Good') : 'Good',
        damageFound: rejected > 0 ? 'Yes' : 'No',
        expiryChecked: 'No',
        issueType: received < ordered ? 'Quantity Missing' : rejected > 0 ? 'Damaged Material' : 'None',
        remarks: rejected > 0 ? `${rejected} ${mat.unit} damaged in transit` : undefined,
      });
    }
    const onTime = r() < 0.78;
    grns.push({
      id: `GRN-${String(i).padStart(3, '0')}`,
      date: daysAgo(ageDays),
      vendorId: pick(vendorIds),
      projectId: pick(projectIds),
      poNumber: `PO-${String(100 + i).padStart(4, '0')}`,
      deliveryStatus: onTime ? 'On Time' : 'Late',
      invoiceReceived: r() < 0.95 ? 'Yes' : 'No',
      checkedBy: pick(checkers),
      verifiedBy: pick(verifiers),
      items,
      remarks: undefined,
      createdBy: 'u-02',
      createdAt: daysAgo(ageDays),
    });
  }
  return grns;
}

// ---------- Issue Slips (80) ----------
function buildIssues(grns: GRN[]): IssueSlip[] {
  const issues: IssueSlip[] = [];
  const projectIds = seedProjects.map((p) => p.id);
  const requesters = ['Suresh Nair', 'Anjali Pawar', 'Manish Verma', 'Priya Shetty', 'Anil Khan'];
  const issuers = ['Ravi Kumar', 'Kiran Desai'];
  const receivers = ['Mahesh Patil', 'Anil Khan', 'Dinesh Rao', 'Vikas More'];
  const purposes = seedPurposes.map((p) => p.name);
  const workAreas = seedWorkAreas.map((w) => w.name);

  // Pre-compute total accepted per material so we don't go below 0 stock; target issuing ~50% of accepted.
  const accepted = new Map<string, number>();
  grns.forEach((g) => g.items.forEach((it) => {
    accepted.set(it.materialId, (accepted.get(it.materialId) ?? 0) + it.acceptedQty);
  }));
  // Leave a few materials (3 of 30) at near-zero/low to showcase alerts.
  const lowStockPicks = new Set([seedMaterials[9]!.id, seedMaterials[17]!.id, seedMaterials[28]!.id]);
  const budget = new Map<string, number>();
  seedMaterials.forEach((m) => {
    const acc = accepted.get(m.id) ?? 0;
    // For demo: issue ~50% normally, ~90-95% for "low stock" picks so they trigger alert.
    const pct = lowStockPicks.has(m.id) ? 0.9 + r() * 0.05 : 0.4 + r() * 0.2;
    budget.set(m.id, Math.floor(acc * pct));
  });

  for (let i = 1; i <= 80; i++) {
    const ageDays = 85 - Math.floor((i / 80) * 82);
    const numItems = 1 + Math.floor(r() * 3);
    const items: IssueItem[] = [];
    for (let j = 0; j < numItems; j++) {
      // Pick a material that still has budget
      const candidates = seedMaterials.filter((m) => (budget.get(m.id) ?? 0) > 5);
      if (!candidates.length) break;
      const mat = candidates[Math.floor(r() * candidates.length)]!;
      const matBudget = budget.get(mat.id) ?? 0;
      // Issue up to 15% of remaining budget (so spread across multiple slips)
      const maxIssue = Math.max(5, Math.floor(matBudget * (0.1 + r() * 0.3)));
      const requested = Math.min(matBudget, maxIssue);
      const shortFrac = r();
      let issued = requested;
      let flag: IssueFlag = 'Normal Issue';
      if (shortFrac < 0.15) {
        issued = Math.floor(requested * (0.7 + r() * 0.2));
        flag = 'Short Issue';
      } else if (shortFrac > 0.95) {
        issued = Math.ceil(requested * (1.05 + r() * 0.08));
        flag = 'Over Issue';
      } else if (shortFrac > 0.9) {
        flag = 'Emergency Issue';
      }
      // Cap issued so we never exceed budget
      issued = Math.min(issued, matBudget);
      if (issued <= 0) continue;
      budget.set(mat.id, matBudget - issued);
      items.push({
        id: `iss-item-${i}-${j}`,
        materialId: mat.id,
        requestedQty: requested,
        issuedQty: issued,
        purpose: pick(purposes),
        workArea: pick(workAreas),
        flag,
        remarks: flag === 'Short Issue' ? 'Balance to be issued later' : undefined,
      });
    }
    if (!items.length) continue;
    const approvalRnd = r();
    const approvalStatus: ApprovalStatus = approvalRnd < 0.85 ? 'Approved' : approvalRnd < 0.95 ? 'Pending' : 'Rejected';
    issues.push({
      id: `ISS-${String(i).padStart(3, '0')}`,
      date: daysAgo(ageDays),
      projectId: pick(projectIds),
      department: pick(seedDepartments).name,
      requestedBy: pick(requesters),
      approvalStatus,
      issuedBy: pick(issuers),
      receivedBy: pick(receivers),
      items,
      remarks: undefined,
      createdBy: 'u-04',
      createdAt: daysAgo(ageDays),
    });
  }
  return issues;
}

export const seedGRNs: GRN[] = buildGRNs();
export const seedIssues: IssueSlip[] = buildIssues(seedGRNs);

// ---------- Stock Adjustments (12: mix of approved + pending + rejected) ----------
function buildAdjustments(): StockAdjustment[] {
  const specs: Array<{ matIdx: number; type: AdjustmentType; delta: number; reason: string; status: ApprovalStatus; days: number; requester: string }> = [
    { matIdx: 4,  type: 'Damage / Loss',      delta: -50,  reason: 'Water seepage damaged 50kg in store corner', status: 'Approved', days: 45, requester: 'Ravi Kumar' },
    { matIdx: 9,  type: 'Physical Variance',  delta: -80,  reason: 'Month-end stocktake variance', status: 'Approved', days: 30, requester: 'Kiran Desai' },
    { matIdx: 14, type: 'Wastage',            delta: -120, reason: 'Breakage during unloading', status: 'Approved', days: 22, requester: 'Ravi Kumar' },
    { matIdx: 0,  type: 'Found / Excess',     delta: 25,   reason: 'Extra bags found in rear storage', status: 'Approved', days: 18, requester: 'Kiran Desai' },
    { matIdx: 24, type: 'Correction',         delta: -15,  reason: 'Double-counted in GRN-033', status: 'Approved', days: 12, requester: 'Arjun Mehta' },
    { matIdx: 19, type: 'Theft',              delta: -40,  reason: 'Reported missing — incident logged', status: 'Approved', days: 8, requester: 'Kiran Desai' },
    { matIdx: 5,  type: 'Physical Variance',  delta: -200, reason: 'Stocktake: physical 5500kg vs system 5700kg', status: 'Pending',  days: 3, requester: 'Ravi Kumar' },
    { matIdx: 22, type: 'Damage / Loss',      delta: -8,   reason: 'Pipe cracked while relocating', status: 'Pending',  days: 2, requester: 'Suresh Nair' },
    { matIdx: 26, type: 'Wastage',            delta: -30,  reason: 'Tiles broken during cutting', status: 'Pending',  days: 1, requester: 'Anjali Pawar' },
    { matIdx: 10, type: 'Found / Excess',     delta: 40,   reason: 'Sand pile remeasured', status: 'Pending',  days: 1, requester: 'Manish Verma' },
    { matIdx: 17, type: 'Correction',         delta: 100,  reason: 'Wrong issued qty in ISS-022 — returned unused', status: 'Rejected', days: 25, requester: 'Priya Shetty' },
    { matIdx: 2,  type: 'Damage / Loss',      delta: -5,   reason: 'Bag torn in transit', status: 'Approved', days: 50, requester: 'Ravi Kumar' },
  ];
  return specs.map((s, i) => {
    const mat = seedMaterials[s.matIdx]!;
    const project = seedProjects[i % seedProjects.length]!;
    return {
      id: `ADJ-${String(i + 1).padStart(3, '0')}`,
      date: daysAgo(s.days),
      projectId: project.id,
      materialId: mat.id,
      type: s.type,
      delta: s.delta,
      systemCountAtEntry: 0, // snapshot — will be recomputed in UI if needed
      physicalCount: s.type === 'Physical Variance' ? Math.max(0, 500 + s.delta) : undefined,
      reason: s.reason,
      approvalStatus: s.status,
      requestedBy: s.requester,
      approvedBy: s.status === 'Approved' ? 'Arjun Mehta' : s.status === 'Rejected' ? 'Arjun Mehta' : undefined,
      remarks: undefined,
      createdBy: 'u-02',
      createdAt: daysAgo(s.days),
    };
  });
}

export const seedAdjustments: StockAdjustment[] = buildAdjustments();

export const seedSettings: Settings = {
  companyName: 'Mahaan Realty',
  logoUrl: '/logo.avif',
  currency: 'INR',
  currencySymbol: '₹',
  dateFormat: 'dd MMM yyyy',
  globalMinStockThreshold: 0,
};
