import { LearningProgress, MonthlyProgram, Product, QuizScore } from '../types';
import { SEED_PRODUCTS, SEED_PROGRAMS } from './seedData';
import { uid } from '../utils/format';

/**
 * Tầng dữ liệu (Giai đoạn 2.2 - storageService.ts)
 * Toàn bộ ghi/đọc qua localStorage. Sau này chỉ cần thay các hàm trong file
 * này bằng API call là chuyển sang database thật (Giai đoạn 6) mà không đụng UI.
 */

const KEY_PRODUCTS = 'plh.products.v1';
const KEY_PROGRAMS = 'plh.programs.v1';
const KEY_PROGRESS = 'plh.progress.v1';

export const EMPTY_PROGRESS: LearningProgress = {
  daHocSanPham: [],
  daHocChuongTrinh: [],
  diemQuiz: [],
};

function safeParse<T>(raw: string | null, fallback: T): T {
  if (raw == null) return fallback;
  try {
    const value = JSON.parse(raw) as T;
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

// ---------- Sản phẩm ----------

export function getProducts(): Product[] {
  const raw = localStorage.getItem(KEY_PRODUCTS);
  if (raw === null) {
    // Lần chạy đầu tiên: nạp dữ liệu mẫu để web không bị trống
    saveProducts(SEED_PRODUCTS);
    return SEED_PRODUCTS.map((p) => ({ ...p }));
  }
  return safeParse<Product[]>(raw, []);
}

export function saveProducts(list: Product[]): void {
  localStorage.setItem(KEY_PRODUCTS, JSON.stringify(list));
}

// ---------- Chương trình tháng ----------

export function getPrograms(): MonthlyProgram[] {
  const raw = localStorage.getItem(KEY_PROGRAMS);
  if (raw === null) {
    savePrograms(SEED_PROGRAMS);
    return SEED_PROGRAMS.map((c) => ({ ...c }));
  }
  return safeParse<MonthlyProgram[]>(raw, []);
}

export function savePrograms(list: MonthlyProgram[]): void {
  localStorage.setItem(KEY_PROGRAMS, JSON.stringify(list));
}

// ---------- Tiến độ học ----------

export function getProgress(): LearningProgress {
  const p = safeParse<LearningProgress>(localStorage.getItem(KEY_PROGRESS), EMPTY_PROGRESS);
  return {
    daHocSanPham: Array.isArray(p.daHocSanPham) ? p.daHocSanPham : [],
    daHocChuongTrinh: Array.isArray(p.daHocChuongTrinh) ? p.daHocChuongTrinh : [],
    diemQuiz: Array.isArray(p.diemQuiz) ? p.diemQuiz : [],
  };
}

export function saveProgress(progress: LearningProgress): void {
  localStorage.setItem(KEY_PROGRESS, JSON.stringify(progress));
}

/** Pure helper: bật/tắt đánh dấu "đã nắm rõ" */
export function toggleProductLearned(progress: LearningProgress, id: string): LearningProgress {
  const has = progress.daHocSanPham.includes(id);
  return {
    ...progress,
    daHocSanPham: has
      ? progress.daHocSanPham.filter((x) => x !== id)
      : [...progress.daHocSanPham, id],
  };
}

export function toggleProgramLearned(progress: LearningProgress, id: string): LearningProgress {
  const has = progress.daHocChuongTrinh.includes(id);
  return {
    ...progress,
    daHocChuongTrinh: has
      ? progress.daHocChuongTrinh.filter((x) => x !== id)
      : [...progress.daHocChuongTrinh, id],
  };
}

export function addQuizScore(progress: LearningProgress, score: Omit<QuizScore, 'id' | 'ngay'>): LearningProgress {
  const diemQuiz = [
    ...progress.diemQuiz,
    { id: uid(), ngay: new Date().toISOString(), ...score },
  ].slice(-20); // giữ 20 lần gần nhất
  return { ...progress, diemQuiz };
}

// ---------- Dữ liệu hệ thống ----------

export function clearAllData(): void {
  saveProducts([]);
  savePrograms([]);
  saveProgress({ ...EMPTY_PROGRESS, diemQuiz: [] });
}

export function restoreSeedData(): { products: Product[]; programs: MonthlyProgram[] } {
  const products = SEED_PRODUCTS.map((p) => ({ ...p }));
  const programs = SEED_PROGRAMS.map((c) => ({ ...c }));
  saveProducts(products);
  savePrograms(programs);
  return { products, programs };
}

// ---------- Backup / Restore JSON ----------

export interface BackupFile {
  app: 'product-campaign-learning-hub';
  version: 1;
  exportedAt: string;
  products: Product[];
  programs: MonthlyProgram[];
  progress: LearningProgress;
}

export function buildBackup(
  products: Product[],
  programs: MonthlyProgram[],
  progress: LearningProgress
): BackupFile {
  return {
    app: 'product-campaign-learning-hub',
    version: 1,
    exportedAt: new Date().toISOString(),
    products,
    programs,
    progress,
  };
}

export function isBackupFile(value: unknown): value is BackupFile {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    Array.isArray(v.products) &&
    Array.isArray(v.programs) &&
    typeof v.exportedAt === 'string' &&
    (v.progress == null || typeof v.progress === 'object')
  );
}

export function normalizeBackupProgress(progress: unknown): LearningProgress {
  if (!progress || typeof progress !== 'object') return { ...EMPTY_PROGRESS };
  return getProgressFromRaw(progress);
}

function getProgressFromRaw(raw: unknown): LearningProgress {
  const p = raw as Partial<LearningProgress>;
  return {
    daHocSanPham: Array.isArray(p.daHocSanPham) ? p.daHocSanPham : [],
    daHocChuongTrinh: Array.isArray(p.daHocChuongTrinh) ? p.daHocChuongTrinh : [],
    diemQuiz: Array.isArray(p.diemQuiz) ? p.diemQuiz : [],
  };
}