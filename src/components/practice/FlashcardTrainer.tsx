import { useMemo, useState } from 'react';
import { Check, Layers, RefreshCw, RotateCcw, Trophy } from 'lucide-react';
import { MonthlyProgram, Product } from '../../types';
import { EmptyState, ProgressBar, cx } from '../ui';
import {
  currentMonthStr,
  formatMonthVN,
  formatVND,
  programTypeBadgeClass,
} from '../../utils/format';

interface Flashcard {
  id: string;
  frontTitle: string;
  frontMeta: string;
  backTitle: string;
  backLines: { label: string; text: string }[];
  backFooter: string;
}

interface Props {
  products: Product[];
  programs: MonthlyProgram[];
}

function shuffle<T>(input: T[]): T[] {
  const arr = [...input];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildProductCards(products: Product[]): Flashcard[] {
  return products.map((p) => ({
    id: p.id,
    frontTitle: p.tenSp,
    frontMeta: `Mã ${p.maSp} - ${p.danhMuc}`,
    backTitle: formatVND(p.giaNiemyet),
    backLines: [
      ...p.usp.map((u) => ({ label: 'USP', text: u })),
      ...(p.khachHangMucTieu ? [{ label: 'KH mục tiêu', text: p.khachHangMucTieu }] : []),
    ],
    backFooter: p.faq ? 'Có FAQ trong chi tiết sản phẩm' : '',
  }));
}

function buildProgramCards(programs: MonthlyProgram[]): Flashcard[] {
  return programs.map((c) => ({
    id: c.id,
    frontTitle: c.tenChuongTrinh,
    frontMeta: `${formatMonthVN(c.thang)} - ${c.loai}`,
    backTitle: c.loai,
    backLines: [
      ...(c.chiTietCoChe ? [{ label: 'Cơ chế', text: c.chiTietCoChe }] : []),
      ...(c.dieuKienLuuY ? [{ label: 'Lưu ý', text: c.dieuKienLuuY }] : []),
    ],
    backFooter: c.spApDung.length ? `Áp dụng: ${c.spApDung.join('; ')}` : '',
  }));
}

export default function FlashcardTrainer({ products, programs }: Props) {
  const month = currentMonthStr();
  const monthPrograms = useMemo(() => programs.filter((c) => c.thang === month), [programs, month]);

  const [deck, setDeck] = useState<Flashcard[] | null>(null); // bộ thẻ đang học (đã shuffle)
  const [queue, setQueue] = useState<Flashcard[]>([]);
  const [total, setTotal] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [lastDeckKind, setLastDeckKind] = useState<'product' | 'program' | null>(null);

  const current = queue[0];
  const done = deck !== null && queue.length === 0;
  const position = total - queue.length + (queue.length > 0 ? 1 : 0);

  const startDeck = (cards: Flashcard[], kind: 'product' | 'program') => {
    const shuffled = shuffle(cards);
    setDeck(shuffled);
    setQueue(shuffled);
    setTotal(shuffled.length);
    setFlipped(false);
    setLastDeckKind(kind);
  };

  const knew = () => {
    setFlipped(false);
    setQueue((q) => q.slice(1));
  };

  const reviewAgain = () => {
    setFlipped(false);
    setQueue((q) => (q.length > 1 ? [...q.slice(1), q[0]] : q));
  };

  const restart = () => {
    if (!deck) return;
    setQueue(shuffle(deck));
    setFlipped(false);
  };

  if (products.length === 0 && programs.length === 0) {
    return (
      <EmptyState
        icon={<Layers size={32} />}
        title="Chưa có dữ liệu để học"
        description="Vào tab Quản lý dữ liệu để thêm sản phẩm / chương trình hoặc import file Excel."
      />
    );
  }

  // ----- Màn hình hoàn thành -----
  if (done) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100">
          <Trophy size={30} className="text-amber-500" />
        </div>
        <h3 className="mt-4 text-lg font-bold text-slate-800">Hoàn thành bộ thẻ!</h3>
        <p className="mt-1 text-sm text-slate-500">
          Bạn đã lướt qua {total} thẻ. Thẻ "cần ôn lại" đã được đẩy vào cuối hàng đợi.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button
            onClick={restart}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
          >
            <RotateCcw size={15} /> Học lại bộ này
          </button>
          <button
            onClick={() => {
              setDeck(null);
              setQueue([]);
              setLastDeckKind(null);
            }}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Chọn bộ khác
          </button>
        </div>
      </div>
    );
  }

  // ----- Màn hình chọn bộ thẻ -----
  if (deck === null || !current) {
    if (deck !== null && !current) return null; // không xảy ra
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <button
          onClick={() => products.length > 0 && startDeck(buildProductCards(products), 'product')}
          disabled={products.length === 0}
          className="group rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Layers size={22} />
          </div>
          <h3 className="mt-3 font-semibold text-slate-800 group-hover:text-indigo-700">
            Ôn Sản phẩm
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            {products.length} thẻ - Mặt trước: Tên + Mã. Mặt sau: Giá + USP + Khách hàng mục tiêu.
          </p>
        </button>

        <button
          onClick={() => monthPrograms.length > 0 && startDeck(buildProgramCards(monthPrograms), 'program')}
          disabled={monthPrograms.length === 0}
          className="group rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-violet-300 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            <Layers size={22} />
          </div>
          <h3 className="mt-3 font-semibold text-slate-800 group-hover:text-violet-700">
            Ôn Chương trình {formatMonthVN(month)}
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            {monthPrograms.length > 0
              ? `${monthPrograms.length} thẻ - Mặt trước: Tên chương trình. Mặt sau: Cơ chế + Lưu ý.`
              : 'Tháng này chưa có chương trình nào.'}
          </p>
        </button>
      </div>
    );
  }

  // ----- Màn hình học thẻ -----
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-slate-600">
          Thẻ {position}/{total}
        </span>
        <button
          onClick={() => {
            setDeck(null);
            setQueue([]);
            setLastDeckKind(null);
          }}
          className="text-slate-400 transition hover:text-slate-600"
        >
          ← Đổi bộ thẻ
        </button>
      </div>

      <ProgressBar value={(position / total) * 100} barClass="bg-violet-500" />

      <div className="perspective-1200">
        <div
          className={cx(
            'relative h-80 w-full cursor-pointer transition-transform duration-500 preserve-3d',
            flipped && 'rotate-y-180'
          )}
          onClick={() => setFlipped((f) => !f)}
        >
          {/* Mặt trước */}
          <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 p-6 text-center text-white shadow-lg backface-hidden">
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
              Nhấn để lật thẻ
            </span>
            <h3 className="mt-4 text-xl font-bold leading-snug">{current.frontTitle}</h3>
            <p className="mt-2 text-sm text-indigo-100">{current.frontMeta}</p>
          </div>

          {/* Mặt sau */}
          <div className="absolute inset-0 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-lg backface-hidden rotate-y-180">
            <h3 className="text-lg font-bold text-emerald-600">{current.backTitle}</h3>
            <div className="mt-3 space-y-2.5">
              {current.backLines.map((line, i) => (
                <div key={i}>
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-indigo-500">
                    {line.label}
                  </span>
                  <p className="text-sm leading-relaxed text-slate-600">{line.text}</p>
                </div>
              ))}
            </div>
            {current.backFooter && (
              <p className="mt-3 border-t border-slate-100 pt-2.5 text-xs text-slate-400">
                {current.backFooter}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={reviewAgain}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-amber-300 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-700 transition hover:bg-amber-100"
        >
          <RefreshCw size={16} /> Cần ôn lại
        </button>
        <button
          onClick={knew}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
        >
          <Check size={16} /> Đã thuộc
        </button>
      </div>

      {lastDeckKind === 'program' && monthPrograms.length > 0 && (
        <p className="text-center text-xs text-slate-400">
          Bộ thẻ lấy theo tháng hệ thống: {formatMonthVN(month)}
        </p>
      )}
    </div>
  );
}