import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatINR(n: number | undefined | null, withSymbol = true): string {
  if (n == null || Number.isNaN(n)) return withSymbol ? '₹0' : '0';
  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 2,
  }).format(n);
  return withSymbol ? `₹${formatted}` : formatted;
}

export function formatNumber(n: number | undefined | null): string {
  if (n == null || Number.isNaN(n)) return '0';
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(n);
}

export function formatDate(iso: string | Date | undefined): string {
  if (!iso) return '';
  const d = typeof iso === 'string' ? new Date(iso) : iso;
  if (Number.isNaN(d.getTime())) return '';
  const dd = String(d.getDate()).padStart(2, '0');
  const mmm = d.toLocaleString('en-US', { month: 'short' });
  const yyyy = d.getFullYear();
  return `${dd} ${mmm} ${yyyy}`;
}

export function formatDateInput(iso: string | Date | undefined): string {
  if (!iso) return '';
  const d = typeof iso === 'string' ? new Date(iso) : iso;
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

export function todayISO(): string {
  return new Date().toISOString();
}

export function nextId(prefix: string, existing: string[]): string {
  const max = existing
    .filter((x) => x.startsWith(prefix + '-'))
    .map((x) => parseInt(x.split('-')[1] ?? '0', 10))
    .filter((x) => !Number.isNaN(x))
    .reduce((acc, n) => (n > acc ? n : acc), 0);
  return `${prefix}-${String(max + 1).padStart(3, '0')}`;
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function randomId(): string {
  return Math.random().toString(36).slice(2, 10);
}
