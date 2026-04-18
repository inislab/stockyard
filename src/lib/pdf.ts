import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { GRN, IssueSlip, Vendor, Project, Material, Settings } from '@/types';
import { formatDate, formatINR, formatNumber } from '@/lib/utils';

export function generateGRNPdf(
  grn: GRN,
  vendor: Vendor | undefined,
  project: Project | undefined,
  materials: Material[],
  settings: Settings,
) {
  const doc = new jsPDF();
  const W = doc.internal.pageSize.getWidth();

  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text(settings.companyName, 14, 18);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100);
  doc.text('StockYard · Material Inventory System', 14, 24);
  doc.setTextColor(0);

  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('GOODS RECEIVED NOTE', W - 14, 18, { align: 'right' });
  doc.setFontSize(11);
  doc.text(grn.id, W - 14, 24, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Date: ${formatDate(grn.date)}`, W - 14, 30, { align: 'right' });

  doc.setDrawColor(220);
  doc.line(14, 34, W - 14, 34);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('Project', 14, 42);
  doc.text('Vendor', 80, 42);
  doc.text('PO No.', 150, 42);
  doc.setFont('helvetica', 'normal');
  doc.text(project?.name ?? '—', 14, 48);
  doc.text(vendor?.name ?? '—', 80, 48);
  doc.text(grn.poNumber, 150, 48);
  if (project?.location) doc.text(project.location, 14, 53);
  if (vendor?.contactPerson) doc.text(vendor.contactPerson, 80, 53);

  const rows = grn.items.map((it, i) => {
    const m = materials.find((x) => x.id === it.materialId);
    return [
      String(i + 1),
      m?.name ?? '—',
      m?.unit ?? '',
      formatNumber(it.orderedQty),
      formatNumber(it.receivedQty),
      formatNumber(it.acceptedQty),
      formatNumber(it.rejectedQty),
      formatINR(it.unitRate),
      formatINR(it.acceptedQty * it.unitRate),
      it.qualityStatus,
    ];
  });

  autoTable(doc, {
    head: [['#', 'Material', 'Unit', 'Ord.', 'Rec.', 'Acc.', 'Rej.', 'Rate', 'Value', 'Quality']],
    body: rows,
    startY: 60,
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [11, 127, 232], textColor: 255, fontSize: 8 },
    columnStyles: {
      3: { halign: 'right' }, 4: { halign: 'right' }, 5: { halign: 'right' },
      6: { halign: 'right' }, 7: { halign: 'right' }, 8: { halign: 'right' },
    },
  });

  const total = grn.items.reduce((a, it) => a + it.acceptedQty * it.unitRate, 0);
  const endY = (doc as any).lastAutoTable.finalY + 8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(`Total Accepted Value: ${formatINR(total)}`, W - 14, endY, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100);
  doc.text(`Checked by: ${grn.checkedBy}`, 14, endY + 12);
  doc.text(`Verified by: ${grn.verifiedBy || '—'}`, 14, endY + 17);
  doc.text(`Delivery Status: ${grn.deliveryStatus}  ·  Invoice: ${grn.invoiceReceived}`, 14, endY + 22);

  doc.save(`${grn.id}.pdf`);
}

export function generateIssuePdf(
  iss: IssueSlip,
  project: Project | undefined,
  materials: Material[],
  settings: Settings,
) {
  const doc = new jsPDF();
  const W = doc.internal.pageSize.getWidth();

  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text(settings.companyName, 14, 18);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100);
  doc.text('StockYard · Material Inventory System', 14, 24);
  doc.setTextColor(0);

  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('MATERIAL ISSUE SLIP', W - 14, 18, { align: 'right' });
  doc.setFontSize(11);
  doc.text(iss.id, W - 14, 24, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Date: ${formatDate(iss.date)}`, W - 14, 30, { align: 'right' });

  doc.setDrawColor(220);
  doc.line(14, 34, W - 14, 34);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('Project', 14, 42);
  doc.text('Department', 80, 42);
  doc.text('Requested By', 150, 42);
  doc.setFont('helvetica', 'normal');
  doc.text(project?.name ?? '—', 14, 48);
  doc.text(iss.department, 80, 48);
  doc.text(iss.requestedBy, 150, 48);

  const rows = iss.items.map((it, i) => {
    const m = materials.find((x) => x.id === it.materialId);
    return [
      String(i + 1),
      m?.name ?? '—',
      m?.unit ?? '',
      formatNumber(it.requestedQty),
      formatNumber(it.issuedQty),
      it.purpose,
      it.workArea,
      it.flag,
    ];
  });

  autoTable(doc, {
    head: [['#', 'Material', 'Unit', 'Requested', 'Issued', 'Purpose', 'Work Area', 'Flag']],
    body: rows,
    startY: 58,
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [245, 158, 11], textColor: 255, fontSize: 8 },
    columnStyles: {
      3: { halign: 'right' }, 4: { halign: 'right' },
    },
  });

  const endY = (doc as any).lastAutoTable.finalY + 10;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100);
  doc.text(`Approval Status: ${iss.approvalStatus}`, 14, endY);
  doc.text(`Issued by: ${iss.issuedBy}`, 14, endY + 5);
  doc.text(`Received by: ${iss.receivedBy}`, 14, endY + 10);

  doc.save(`${iss.id}.pdf`);
}
