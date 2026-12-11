import * as XLSX from 'xlsx';
import { MonthlyProgram, Product } from '../types';
import { BackupFile } from '../data/storageService';

/**
 * Dịch vụ Xuất dữ liệu (Giai đoạn 4.3)
 * - Excel .xlsx: 2 sheet San_Pham + Chuong_Trinh_Thang, căn độ rộng cột.
 * - CSV: luôn ghép chuỗi \uFEFF (UTF-8 BOM) để Excel trên Windows đọc đúng tiếng Việt.
 * - JSON Backup: toàn bộ dữ liệu + tiến độ học.
 */

export const PRODUCT_HEADERS = [
  'Mã SP',
  'Tên SP',
  'Danh mục',
  'Giá niêm yết',
  'Điểm nổi bật (USP - cách nhau bởi dấu ;)',
  'Khách hàng mục tiêu',
  'Câu hỏi thường gặp',
];

export const PROGRAM_HEADERS = [
  'Tháng (YYYY-MM)',
  'Tên chương trình',
  'Loại (Khuyến mãi/Ra mắt/Thi đua)',
  'SP áp dụng',
  'Chi tiết cơ chế',
  'Điều kiện & Lưu ý',
  'Ngày bắt đầu',
  'Ngày kết thúc',
];

const PRODUCT_COL_WIDTHS = [{ wch: 10 }, { wch: 34 }, { wch: 18 }, { wch: 14 }, { wch: 55 }, { wch: 34 }, { wch: 45 }];
const PROGRAM_COL_WIDTHS = [{ wch: 15 }, { wch: 34 }, { wch: 28 }, { wch: 30 }, { wch: 45 }, { wch: 34 }, { wch: 14 }, { wch: 14 }];

function productRow(p: Product): (string | number)[] {
  return [p.maSp, p.tenSp, p.danhMuc, p.giaNiemyet, p.usp.join('; '), p.khachHangMucTieu, p.faq];
}

function programRow(c: MonthlyProgram): (string | number)[] {
  return [c.thang, c.tenChuongTrinh, c.loai, c.spApDung.join('; '), c.chiTietCoChe, c.dieuKienLuuY, c.ngayBatDau, c.ngayKetThuc];
}

function downloadBlob(filename: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Tải file Excel mẫu đúng cấu trúc Giai đoạn 1.1 */
export function downloadTemplate(): void {
  const wb = XLSX.utils.book_new();

  const wsP = XLSX.utils.aoa_to_sheet([
    PRODUCT_HEADERS,
    [
      'SP001',
      'Cà phê rang mộc Mộc Nâu 500g',
      'Cà phê',
      185000,
      '100% hạt Arabi Đà Lạt; Rang mộc không đường',
      'Dân văn phòng 25-40 tuổi',
      'Q: Câu hỏi?\nA: Trả lời.',
    ],
  ]);
  wsP['!cols'] = PRODUCT_COL_WIDTHS;
  XLSX.utils.book_append_sheet(wb, wsP, 'San_Pham');

  const wsC = XLSX.utils.aoa_to_sheet([
    PROGRAM_HEADERS,
    [
      '2026-12',
      'Tuần lễ cà phê Việt',
      'Khuyến mãi',
      'SP001; SP005',
      'Mua 2 tặng 1',
      'Mỗi hóa đơn chỉ áp dụng 1 lần',
      '2026-12-05',
      '2026-12-28',
    ],
  ]);
  wsC['!cols'] = PROGRAM_COL_WIDTHS;
  XLSX.utils.book_append_sheet(wb, wsC, 'Chuong_Trinh_Thang');

  XLSX.writeFile(wb, 'Mau_Learning_Hub_San_Pham_Chuong_Trinh.xlsx');
}

/** Xuất Excel 2 sheet */
export function exportExcel(products: Product[], programs: MonthlyProgram[]): void {
  const wb = XLSX.utils.book_new();

  const wsP = XLSX.utils.aoa_to_sheet([PRODUCT_HEADERS, ...products.map(productRow)]);
  wsP['!cols'] = PRODUCT_COL_WIDTHS;
  XLSX.utils.book_append_sheet(wb, wsP, 'San_Pham');

  const wsC = XLSX.utils.aoa_to_sheet([PROGRAM_HEADERS, ...programs.map(programRow)]);
  wsC['!cols'] = PROGRAM_COL_WIDTHS;
  XLSX.utils.book_append_sheet(wb, wsC, 'Chuong_Trinh_Thang');

  XLSX.writeFile(wb, 'Learning_Hub_Data.xlsx');
}

function rowsToCsv(rows: (string | number)[][]): string {
  return rows
    .map((row) =>
      row
        .map((cell) => {
          const s = String(cell ?? '');
          return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
        })
        .join(',')
    )
    .join('\r\n');
}

function downloadCsv(filename: string, rows: (string | number)[][]): void {
  // Bắt buộc có BOM \uFEFF để Excel Windows đọc đúng tiếng Việt
  downloadBlob(filename, new Blob(['\uFEFF' + rowsToCsv(rows)], { type: 'text/csv;charset=utf-8;' }));
}

export function exportCsvProducts(products: Product[]): void {
  downloadCsv('San_Pham.csv', [PRODUCT_HEADERS, ...products.map(productRow)]);
}

export function exportCsvPrograms(programs: MonthlyProgram[]): void {
  downloadCsv('Chuong_Trinh_Thang.csv', [PROGRAM_HEADERS, ...programs.map(programRow)]);
}

export function downloadBackup(backup: BackupFile): void {
  const date = backup.exportedAt.slice(0, 10);
  downloadBlob(
    `Learning_Hub_Backup_${date}.json`,
    new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
  );
}