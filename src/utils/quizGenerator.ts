import { MonthlyProgram, Product } from '../types';
import { formatVND, uid } from './format';

/**
 * Thuật toán sinh câu hỏi ngẫu nhiên từ dữ liệu đang có (Giai đoạn 3.3)
 * Ví dụ: lấy đúng tên 1 SP + giá đúng của nó, bốc ngẫu nhiên giá của các SP khác làm đáp án nhiễu.
 */

export interface QuizQuestion {
  id: string;
  category: 'product' | 'program';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

function shuffle<T>(input: T[]): T[] {
  const arr = [...input];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function makeQuestion(
  category: 'product' | 'program',
  question: string,
  correct: string,
  distractorPool: string[],
  explanation: string
): QuizQuestion {
  const seen = new Set<string>([correct]);
  const distractors: string[] = [];
  for (const item of shuffle(distractorPool)) {
    if (!seen.has(item)) {
      seen.add(item);
      distractors.push(item);
    }
    if (distractors.length === 3) break;
  }
  const options = shuffle([correct, ...distractors]);
  return {
    id: uid(),
    category,
    question,
    options,
    correctIndex: options.indexOf(correct),
    explanation,
  };
}

export function generateQuiz(products: Product[], programs: MonthlyProgram[], count: number): QuizQuestion[] {
  const pool: QuizQuestion[] = [];

  for (const p of products) {
    const others = products.filter((o) => o.id !== p.id);

    // Câu 1: Giá niêm yết
    pool.push(
      makeQuestion(
        'product',
        `Sản phẩm "${p.tenSp}" (${p.maSp}) có giá niêm yết bao nhiêu?`,
        formatVND(p.giaNiemyet),
        others.map((o) => formatVND(o.giaNiemyet)),
        `Theo bảng giá niêm yết, ${p.maSp} - ${p.tenSp} thuộc danh mục "${p.danhMuc || 'khác'}" có giá ${formatVND(p.giaNiemyet)}.`
      )
    );

    // Câu 2: Điểm nổi bật (USP)
    if (p.usp.length > 0) {
      const correctUsp = p.usp[Math.floor(Math.random() * p.usp.length)];
      const otherUsps = products.filter((o) => o.id !== p.id).flatMap((o) => o.usp);
      pool.push(
        makeQuestion(
          'product',
          `Điểm nổi bật (USP) nào sau đây thuộc về sản phẩm "${p.tenSp}"?`,
          correctUsp,
          otherUsps,
          `Các USP của "${p.tenSp}": ${p.usp.join('; ')}.`
        )
      );
    }

    // Câu 3: Khách hàng mục tiêu
    if (p.khachHangMucTieu) {
      const otherTargets = products
        .filter((o) => o.id !== p.id)
        .map((o) => o.khachHangMucTieu)
        .filter(Boolean);
      pool.push(
        makeQuestion(
          'product',
          `Sản phẩm "${p.tenSp}" (${p.maSp}) hướng đến khách hàng mục tiêu nào?`,
          p.khachHangMucTieu,
          otherTargets,
          `Theo thông tin sản phẩm, "${p.tenSp}" hướng đến: ${p.khachHangMucTieu}.`
        )
      );
    }
  }

  for (const c of programs) {
    const otherPrograms = programs.filter((o) => o.id !== c.id);

    // Câu 4: Loại chương trình
    const loaiOptions = ['Khuyến mãi', 'Ra mắt', 'Thi đua'].filter((l) => l !== c.loai);
    pool.push(
      makeQuestion(
        'program',
        `Chương trình "${c.tenChuongTrinh}" thuộc loại nào?`,
        c.loai,
        loaiOptions,
        `Chương trình "${c.tenChuongTrinh}" (${c.thang}) được phân loại là "${c.loai}".`
      )
    );

    // Câu 5: SP áp dụng
    if (c.spApDung.length > 0) {
      const otherSp = otherPrograms.flatMap((o) => o.spApDung);
      pool.push(
        makeQuestion(
          'program',
          `Chương trình "${c.tenChuongTrinh}" áp dụng cho những sản phẩm nào?`,
          c.spApDung.join('; '),
          otherSp,
          `Chương trình "${c.tenChuongTrinh}" áp dụng cho: ${c.spApDung.join('; ')}.`
        )
      );
    }

    // Câu 6: Cơ chế
    if (c.chiTietCoChe) {
      const otherMechanisms = otherPrograms.map((o) => o.chiTietCoChe).filter(Boolean);
      pool.push(
        makeQuestion(
          'program',
          `Cơ chế của chương trình "${c.tenChuongTrinh}" là gì?`,
          c.chiTietCoChe,
          otherMechanisms,
          `Cơ chế chính thức: ${c.chiTietCoChe}${c.dieuKienLuuY ? ` Lưu ý: ${c.dieuKienLuuY}` : ''}`
        )
      );
    }
  }

  return shuffle(pool).slice(0, Math.min(count, pool.length));
}