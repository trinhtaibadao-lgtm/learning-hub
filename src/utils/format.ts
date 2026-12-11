import { MonthlyProgram, ProgramStatus } from '../types';

/** Sinh id duy nhất (fork-safe với trình duyệt cũ) */
export function uid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** 185000 => "185.000 ₫" */
export function formatVND(value: number): string {
  return `${value.toLocaleString('vi-VN')} ₫`;
}

/** Parse giá từ nhiều định dạng: 185000 | "185.000" | "185,000" | "185.000 ₫" */
export function parsePrice(input: unknown): number | null {
  if (typeof input === 'number') {
    return Number.isFinite(input) && input >= 0 ? input : null;
  }
  if (typeof input !== 'string') return null;
  const cleaned = input.replace(/[^\d]/g, '');
  if (!cleaned) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

const pad = (n: number) => String(n).padStart(2, '0');

function toDateOnly(y: number, m: number, d: number): Date | null {
  const date = new Date(y, m - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) {
    return null;
  }
  return date;
}

/** Chuẩn hoá nhiều kiểu ngày (YYYY-MM-DD, DD/MM/YYYY, đối tượng Date) => YYYY-MM-DD hoặc "" */
export function normalizeDateInput(value: unknown): string {
  if (value == null) return '';
  if (value instanceof Date) {
    return Number.isNaN(value.getTime())
      ? ''
      : `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
  }
  const s = String(value).trim();
  if (!s) return '';

  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) {
    const d = toDateOnly(+m[1], +m[2], +m[3]);
    return d ? `${m[1]}-${pad(+m[2])}-${pad(+m[3])}` : '';
  }

  m = s.match(/^(\d{1,2})[\/](\d{1,2})[\/](\d{4})$/);
  if (m) {
    const d = toDateOnly(+m[3], +m[2], +m[1]);
    return d ? `${m[3]}-${pad(+m[2])}-${pad(+m[1])}` : '';
  }

  return '';
}

export function isValidMonth(s: string): boolean {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(s);
}

export function todayDate(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function currentMonthStr(): string {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}`;
}

/** "2026-12" => "Tháng 12/2026" */
export function formatMonthVN(thang: string): string {
  const m = thang.match(/^(\d{4})-(\d{2})$/);
  if (!m) return thang;
  return `Tháng ${parseInt(m[2], 10)}/${m[1]}`;
}

/** "2026-12-11" => "11/12/2026" */
export function formatDateVN(iso: string): string {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return iso;
  return `${m[3]}/${m[2]}/${m[1]}`;
}

/** Trạng thái chương trình theo ngày hệ thống */
export function getProgramStatus(
  p: Pick<MonthlyProgram, 'ngayBatDau' | 'ngayKetThuc'>,
  now: Date = new Date()
): ProgramStatus {
  const start = normalizeDateInput(p.ngayBatDau);
  const end = normalizeDateInput(p.ngayKetThuc);
  const today = todayDate();
  const todayIso = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;

  if (start && end) {
    if (todayIso < start) return 'upcoming';
    if (todayIso > end) return 'ended';
    return 'active';
  }
  if (start) return todayIso < start ? 'upcoming' : 'active';
  if (end) return todayIso > end ? 'ended' : 'active';
  return 'active';
}

export const PROGRAM_STATUS_META: Record<
  ProgramStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  active: {
    label: 'Đang chạy',
    badgeClass: 'bg-emerald-100 text-emerald-700',
    dotClass: 'bg-emerald-500',
  },
  upcoming: {
    label: 'Sắp diễn ra',
    badgeClass: 'bg-amber-100 text-amber-700',
    dotClass: 'bg-amber-500',
  },
  ended: {
    label: 'Đã kết thúc',
    badgeClass: 'bg-slate-200 text-slate-600',
    dotClass: 'bg-slate-400',
  },
};

export const PROGRAM_TYPE_BADGE: Record<string, string> = {
  'Khuyến mãi': 'bg-rose-100 text-rose-700',
  'Ra mắt': 'bg-sky-100 text-sky-700',
  'Thi đua': 'bg-violet-100 text-violet-700',
};

export function programTypeBadgeClass(loai: string): string {
  return PROGRAM_TYPE_BADGE[loai] ?? 'bg-slate-100 text-slate-600';
}