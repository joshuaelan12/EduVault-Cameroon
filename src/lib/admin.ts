// Shared types and helpers for the admin panel.

export type FirestoreDate = { seconds: number; nanoseconds: number } | Date | string | null | undefined;

export type AdminUser = {
  id: string;
  fullName?: string;
  email?: string;
  phone?: string;
  isActive?: boolean;
  role?: string;
  createdAt?: FirestoreDate;
  locale?: string;
};

export type PaymentRecord = {
  id: string;
  userId: string;
  transId: string;
  amount: number;
  status: string;
  provider?: string;
  medium?: string | null;
  userEmail?: string | null;
  userName?: string | null;
  /** activation, paper or pass. Missing on older records, which were all activations. */
  type?: string;
  paperId?: string | null;
  paperTitle?: string | null;
  /** The student's account id in the previous Firebase project, for payments moved from there. */
  legacyUserId?: string | null;
  createdAt?: FirestoreDate;
};

export type ContactMessage = {
  id: string;
  name: string;
  contact: string;
  topic: string;
  message: string;
  status: 'new' | 'resolved';
  createdAt?: FirestoreDate;
};

export const ACTIVATION_FEE = 500;

/** Converts a Firestore Timestamp-like value to a Date (or null). */
export function toDate(value: FirestoreDate): Date | null {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof value === 'string') {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  if (typeof value === 'object' && 'seconds' in value) return new Date(value.seconds * 1000);
  return null;
}

export function formatXAF(amount: number): string {
  return `${new Intl.NumberFormat('en-US').format(Math.round(amount))} XAF`;
}

export function formatDate(value: FirestoreDate, withTime = false): string {
  const d = toDate(value);
  if (!d) return '—';
  return d.toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  });
}

/** Builds a wa.me link from a Cameroonian phone number in any common format. */
export function whatsappLink(phone?: string | null): string | null {
  if (!phone) return null;
  let digits = phone.replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.length === 9) digits = `237${digits}`;
  return digits.length >= 11 ? `https://wa.me/${digits}` : null;
}

export function initials(name?: string | null): string {
  if (!name) return '?';
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('');
}

/** Groups items into daily buckets for the last `days` days (oldest first). */
export function dailySeries<T>(
  items: T[],
  getDate: (item: T) => Date | null,
  getValue: (item: T) => number,
  days = 30
): { date: string; label: string; value: number }[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const buckets = new Map<string, number>();
  const out: { date: string; label: string; value: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    buckets.set(key, 0);
    out.push({ date: key, label: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), value: 0 });
  }
  for (const item of items) {
    const d = getDate(item);
    if (!d) continue;
    const local = new Date(d);
    local.setHours(0, 0, 0, 0);
    const key = local.toISOString().slice(0, 10);
    if (buckets.has(key)) buckets.set(key, buckets.get(key)! + getValue(item));
  }
  return out.map((o) => ({ ...o, value: buckets.get(o.date) ?? 0 }));
}

/** Downloads rows as a CSV file in the browser. */
export function downloadCsv(filename: string, headers: string[], rows: (string | number | null | undefined)[][]) {
  const escape = (v: string | number | null | undefined) => {
    const s = v === null || v === undefined ? '' : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = [headers, ...rows].map((r) => r.map(escape).join(',')).join('\n');
  const blob = new Blob([`﻿${csv}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
