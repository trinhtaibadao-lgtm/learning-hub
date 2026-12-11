/** Cấu trúc dữ liệu lõi của ứng dụng (Giai đoạn 2.2 - types.ts) */

export interface Product {
  id: string;
  maSp: string; // Mã SP
  tenSp: string; // Tên SP
  danhMuc: string; // Danh mục
  giaNiemyet: number; // Giá niêm yết (VND)
  usp: string[]; // Điểm nổi bật (tách từ chuỗi ";a;b")
  khachHangMucTieu: string; // Khách hàng mục tiêu
  faq: string; // Câu hỏi thường gặp (chuỗi multiline Q/A)
}

export interface MonthlyProgram {
  id: string;
  thang: string; // YYYY-MM
  tenChuongTrinh: string; // Tên chương trình
  loai: string; // Khuyến mãi | Ra mắt | Thi đua
  spApDung: string[]; // SP áp dụng (tách từ chuỗi "a; b")
  chiTietCoChe: string; // Chi tiết cơ chế
  dieuKienLuuY: string; // Điều kiện & Lưu ý
  ngayBatDau: string; // YYYY-MM-DD
  ngayKetThuc: string; // YYYY-MM-DD
}

export interface QuizScore {
  id: string;
  ngay: string; // ISO datetime
  soCau: number;
  soCauDung: number;
}

/** Tiến độ học tập của người dùng */
export interface LearningProgress {
  daHocSanPham: string[]; // danh sách id sản phẩm đã "nắm rõ"
  daHocChuongTrinh: string[]; // danh sách id chương trình đã "nắm rõ"
  diemQuiz: QuizScore[];
}

export type ProgramStatus = 'active' | 'upcoming' | 'ended';

export type AppTab = 'dashboard' | 'knowledge' | 'practice' | 'admin';