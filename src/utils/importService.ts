import * as XLSX from 'xlsx';
import { MonthlyProgram, Product } from '../types';
import { normalizeDateInput, parsePrice, uid } from './format';

/**
 * Dịch vụ đọc file Import (Giai đoạn 4.2)
 * Hỗ trợ .xlsx / .xls / .csv, tự dò sheet & cột theo header chuẩn Giai đoạn 1.1,
 * validate từng dòng -> trả về kết quả Preview (hợp lệ / lỗi) CHƯA lưu vội.
 */

export interface ParsedRowResult {
  kind: 'product' | 'program';
  valid: boolean;
  errors: string[];
  cells: string[];
  product?: Product;
  program?: MonthlyProgram;
}

export interface ImportFileResult {
  fileName: string;
  rows: ParsedRowResult[];
}

export type ImportMode = 'append' | 'overwrite';

const MAX_CELL_PREVIEW = 40;

export function stripBom(text: string): string {
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

/** Bỏ dấu tiếng Việt + thường hóa để dò header kể cả không dấu */
export function normalizeLoose(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Parser CSV thủ công (có hỗ trợ nháy kép, tự dò dấu , hoặc ;) */
export function parseCsvText(text: string): string[][] {
  const clean = stripBom(text).replace(/\r\n?/g, '\n');
  const firstLine = clean.split('\n', 1)[0] ?? '';
  const delimiter =
    (firstLine.match(/;/g) ?? []).length > (firstLine.match(/,/g) ?? []).length ? ';' : ',';

  const rows: string[][] = [];
  let row: string[] = [];
  let cur = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(cur);
      cur = '';
    } else if (ch === '\n') {
      row.push(cur);
      rows.push(row);
      row = [];
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.length > 0 || row.length > 0) {
    row.push(cur);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}

function cellToString(value: unknown): string {
  if (value == null) return '';
  if (value instanceof Date) {
    return Number.isNaN(value.getTime())
      ? ''
      : `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(
          value.getDate()
        ).padStart(2, '0')}`;
  }
  return String(value);
}

type ProductField = 'maSp' | 'tenSp' | 'danhMuc' | 'gia' | 'usp' | 'khachHang' | 'faq';
type ProgramField = 'thang' | 'ten' | 'loai' | 'spApDung' | 'coChe' | 'dieuKien' | 'batDau' | 'ketThuc';

function detectKind(headers: string[]): 'product' | 'program' | null {
  const joined = headers.map(normalizeLoose).join(' | ');
  if (/ma sp|ma san pham/.test(joined)) return 'product';
  if (chuongTrinh(joined) || thang(joined)) return 'program';
  return null;
}
const chuongTrinh = (s: string) => /chuong trinh/.test(s);
const thang = (s: string) => /(^|\| )thang( |$|\|)/.test(s);

function matchProductColumn(header: string): ProductField | null {
  const h = normalizeLoose(header);
  if (!h) return null;
  if (h.includes('ma sp') || h === 'ma') return 'maSp';
  if (h.includes('ten sp') || h.includes('ten san pham')) return 'tenSp';
  if (h.includes('danh muc') || h.includes('nhom hang')) return 'danhMuc';
  if (h.includes('gia')) return 'gia';
  if (h.includes('usp') || h.includes('noi bat') || h.includes('diem noi')) return 'usp';
  if (h.includes('khach hang')) return 'khachHang';
  if (h.includes('cau hoi') || h.includes('faq')) return 'faq';
  return null;
}

function matchProgramColumn(header: string): ProgramField | null {
  const h = normalizeLoose(header);
  if (!h) return null;
  if (h.includes('bat dau')) return 'batDau';
  if (h.includes('ket thuc')) return 'ketThuc';
  if (h.includes('thang')) return 'thang';
  if (h.includes('ten chuong trinh') || h === 'ten' || h.includes('ten')) return 'ten';
  if (h.includes('loai')) return 'loai';
  if (h.includes('ap dung') || h.includes('sp')) return 'spApDung';
  if (h.includes('co che') || h.includes('chi tiet')) return 'coChe';
  if (h.includes('dieu kien') || h.includes('luu y')) return 'dieuKien';
  return null;
}

function truncate(s: string): string {
  return s.length > MAX_CELL_PREVIEW ? `${s.slice(0, MAX_CELL_PREVIEW)}...` : s;
}

function mapProductRows(aoa: string[][]): ParsedRowResult[] {
  const headers = aoa[0] ?? [];
  const colMap = headers.map(matchProductColumn);
  const results: ParsedRowResult[] = [];

  for (let r = 1; r < aoa.length; r++) {
    const raw = aoa[r] ?? [];
    const get = (f: ProductField): string => {
      const idx = colMap.indexOf(f);
      return idx >= 0 ? String(raw[idx] ?? '').trim() : '';
    };

    const cells = [get('maSp'), get('tenSp'), get('danhMuc'), get('gia'), get('usp'), get('khachHang'), get('faq')].map(truncate);
    if (cells.every((c) => !c)) continue; // bỏ qua dòng trống

    const errors: string[] = [];
    const maSp = get('maSp');
    const tenSp = get('tenSp');
    if (!maSp) errors.push('Thiếu Mã SP');
    if (!tenSp) errors.push('Thiếu Tên SP');

    let gia = 0;
    const giaStr = get('gia');
    if (giaStr) {
      const parsed = parsePrice(giaStr);
      if (parsed === null) errors.push('Giá niêm yết không hợp lệ');
      else gia = parsed;
    }

    const product: Product = {
      id: uid(),
      maSp,
      tenSp,
      danhMuc: get('danhMuc') || 'Khác',
      giaNiemyet: gia,
      usp: get('usp')
        .split(';')
        .map((s) => s.trim())
        .filter(Boolean),
      khachHangMucTieu: get('khachHang'),
      faq: get('faq'),
    };

    results.push({ kind: 'product', valid: errors.length === 0, errors, cells, product });
  }
  return results;
}

function mapProgramRows(aoa: string[][]): ParsedRowResult[] {
  const headers = aoa[0] ?? [];
  const colMap = headers.map(matchProgramColumn);
  const results: ParsedRowResult[] = [];

  for (let r = 1; r < aoa.length; r++) {
    const raw = aoa[r] ?? [];
    const get = (f: ProgramField): string => {
      const idx = colMap.indexOf(f);
      return idx >= 0 ? String(raw[idx] ?? '').trim() : '';
    };

    const cells = [get('thang'), get('ten'), get('loai'), get('spApDung'), get('coChe'), get('dieuKien'), get('batDau'), get('ketThuc')].map(truncate);
    if (cells.every((c) => !c)) continue;

    const errors: string[] = [];
    const ten = get('ten');
    if (!ten) errors.push('Thiếu Tên chương trình');

    const thangValue = get('thang');
    if (!thangValue) errors.push('Thiếu Tháng');
    else if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(thangValue)) {
      errors.push('Tháng sai định dạng YYYY-MM');
    }

    const batDauRaw = get('batDau');
    const ketThucRaw = get('ketThuc');
    const batDau = normalizeDateInput(batDauRaw);
    const ketThuc = normalizeDateInput(ketThucRaw);
    if (batDauRaw && !batDau) errors.push('Ngày bắt đầu không hợp lệ');
    if (ketThucRaw && !ketThuc) errors.push('Ngày kết thúc không hợp lệ');
    if (batDau && ketThuc && ketThuc < batDau) {
      errors.push('Ngày kết thúc trước Ngày bắt đầu');
    }

    const program: MonthlyProgram = {
      id: uid(),
      thang: thangValue,
      tenChuongTrinh: ten,
      loai: get('loai') || 'Khuyến mãi',
      spApDung: get('spApDung')
        .split(';')
        .map((s) => s.trim())
        .filter(Boolean),
      chiTietCoChe: get('coChe'),
      dieuKienLuuY: get('dieuKien'),
      ngayBatDau: batDau,
      ngayKetThuc: ketThuc,
    };

    results.push({ kind: 'program', valid: errors.length === 0, errors, cells, program });
  }
  return results;
}

export async function parseImportFile(file: File): Promise<ImportFileResult> {
  const name = file.name.toLowerCase();
  let sheets: { name: string; rows: string[][] }[] = [];

  if (name.endsWith('.csv') || name.endsWith('.txt')) {
    const text = await file.text();
    sheets = [{ name: 'CSV', rows: parseCsvText(text) }];
  } else {
    const buffer = await file.arrayBuffer();
    const wb = XLSX.read(buffer, { type: 'array' });
    sheets = wb.SheetNames.map((sheetName) => {
      const ws = wb.Sheets[sheetName];
      const rows = XLSX.utils.sheet_to_json<unknown[]>(ws, {
        header: 1,
        raw: false,
        defval: '',
      }) as unknown[][];
      return { name: sheetName, rows: rows.map((row) => row.map(cellToString)) };
    });
  }

  const rows: ParsedRowResult[] = [];
  for (const sheet of sheets) {
    const nonEmpty = sheet.rows.filter((r) => r.some((c) => c.trim() !== ''));
    if (nonEmpty.length === 0) continue;
    const kind = detectKind(nonEmpty[0]);
    if (!kind) continue; // bỏ qua sheet không nhận diện được
    rows.push(...(kind === 'product' ? mapProductRows(nonEmpty) : mapProgramRows(nonEmpty)));
  }

  if (rows.length === 0) {
    throw new Error(
      'Không nhận diện được dữ liệu trong file. Hãy dùng file mẫu (2 sheet San_Pham / Chuong_Trinh_Thang) hoặc CSV có header chuẩn.'
    );
  }

  return { fileName: file.name, rows };
}