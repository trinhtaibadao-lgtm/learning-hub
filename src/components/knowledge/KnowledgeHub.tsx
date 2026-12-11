import { useMemo, useState } from 'react';
import {
  CalendarDays,
  Check,
  HelpCircle,
  Package,
  Search,
  Tag,
  Users,
} from 'lucide-react';
import { LearningProgress, MonthlyProgram, Product } from '../../types';
import { Badge, EmptyState, Modal, cx } from '../ui';
import {
  PROGRAM_STATUS_META,
  currentMonthStr,
  formatDateVN,
  formatMonthVN,
  formatVND,
  getProgramStatus,
  programTypeBadgeClass,
} from '../../utils/format';

interface Props {
  products: Product[];
  programs: MonthlyProgram[];
  progress: LearningProgress;
  onToggleProduct: (id: string) => void;
  onToggleProgram: (id: string) => void;
}

type HubTab = 'products' | 'programs';

export default function KnowledgeHub({
  products,
  programs,
  progress,
  onToggleProduct,
  onToggleProgram,
}: Props) {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<HubTab>('products');
  const [category, setCategory] = useState('all');
  const [month, setMonth] = useState(currentMonthStr());
  const [openProduct, setOpenProduct] = useState<Product | null>(null);
  const [openProgram, setOpenProgram] = useState<MonthlyProgram | null>(null);

  const q = query.trim().toLowerCase();

  const categories = useMemo(
    () => Array.from(new Set(products.map((p) => p.danhMuc).filter(Boolean))).sort(),
    [products]
  );

  const monthOptions = useMemo(() => {
    const set = new Set<string>(programs.map((c) => c.thang));
    set.add(currentMonthStr());
    return Array.from(set).sort().reverse();
  }, [programs]);

  const matchesProduct = (p: Product) =>
    !q ||
    p.tenSp.toLowerCase().includes(q || '') ||
    p.maSp.toLowerCase().includes(q || '') ||
    p.danhMuc.toLowerCase().includes(q || '');

  const matchesProgram = (c: MonthlyProgram) =>
    !q ||
    c.tenChuongTrinh.toLowerCase().includes(q || '') ||
    c.spApDung.some((s) => s.toLowerCase().includes(q || ''));

  const filteredProducts = products.filter(
    (p) => (category === 'all' || p.danhMuc === category) && matchesProduct(p)
  );
  const filteredPrograms = programs.filter(
    (c) => (month === 'all' || c.thang === month) && matchesProgram(c)
  );

  const showBothSections = q.length > 0;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-800 sm:text-2xl">Học tập & Tra cứu</h2>
        <p className="mt-1 text-sm text-slate-500">
          Tra cứu nhanh sản phẩm và chương trình tháng - đánh dấu "đã nắm rõ" để cập nhật tiến độ
        </p>
      </div>

      {/* Thanh search toàn cục */}
      <div className="relative">
        <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm theo tên SP, mã SP, danh mục hoặc tên chương trình..."
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-10 text-sm shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            aria-label="Xóa tìm kiếm"
          >
            ✕
          </button>
        )}
      </div>

      {/* Tab switch (ẩn khi đang tìm kiếm toàn cục) */}
      {!showBothSections && (
        <div className="inline-flex rounded-xl bg-slate-200/70 p-1">
          {(
            [
              { id: 'products', label: `Sản phẩm (${products.length})` },
              { id: 'programs', label: `Chương trình (${programs.length})` },
            ] as { id: HubTab; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cx(
                'rounded-lg px-4 py-1.5 text-sm font-medium transition',
                tab === t.id ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      {/* Bộ lọc */}
      {!showBothSections && tab === 'products' && categories.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <Tag size={15} className="text-slate-400" />
          <FilterChip active={category === 'all'} onClick={() => setCategory('all')}>
            Tất cả
          </FilterChip>
          {categories.map((c) => (
            <FilterChip key={c} active={category === c} onClick={() => setCategory(c)}>
              {c}
            </FilterChip>
          ))}
        </div>
      )}

      {!showBothSections && tab === 'programs' && (
        <div className="flex flex-wrap items-center gap-2">
          <CalendarDays size={15} className="text-slate-400" />
          <FilterChip active={month === 'all'} onClick={() => setMonth('all')}>
            Tất cả tháng
          </FilterChip>
          {monthOptions.map((m) => (
            <FilterChip key={m} active={month === m} onClick={() => setMonth(m)}>
              {formatMonthVN(m)}
              {m === currentMonthStr() ? ' (hiện tại)' : ''}
            </FilterChip>
          ))}
        </div>
      )}

      {/* ======= Kết quả tìm kiếm toàn cục ======= */}
      {showBothSections ? (
        filteredProducts.length === 0 && filteredPrograms.length === 0 ? (
          <EmptyState
            icon={<Search size={32} />}
            title="Không tìm thấy kết quả"
            description={`Không có sản phẩm hoặc chương trình nào khớp với "${query}".`}
          />
        ) : (
          <div className="space-y-6">
            {filteredProducts.length > 0 && (
              <section>
                <h3 className="mb-3 text-sm font-semibold text-slate-600">
                  Sản phẩm ({filteredProducts.length})
                </h3>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {filteredProducts.map((p) => (
                    <ProductCard
                      key={p.id}
                      product={p}
                      learned={progress.daHocSanPham.includes(p.id)}
                      onOpen={() => setOpenProduct(p)}
                    />
                  ))}
                </div>
              </section>
            )}
            {filteredPrograms.length > 0 && (
              <section>
                <h3 className="mb-3 text-sm font-semibold text-slate-600">
                  Chương trình ({filteredPrograms.length})
                </h3>
                <div className="space-y-3">
                  {filteredPrograms.map((c) => (
                    <ProgramCard
                      key={c.id}
                      program={c}
                      learned={progress.daHocChuongTrinh.includes(c.id)}
                      onOpen={() => setOpenProgram(c)}
                      onToggle={() => onToggleProgram(c.id)}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>
        )
      ) : tab === 'products' ? (
        /* ======= Tab Sản phẩm ======= */
        products.length === 0 ? (
          <EmptyState
            icon={<Package size={32} />}
            title="Chưa có dữ liệu để học"
            description="Vào tab Quản lý dữ liệu để thêm sản phẩm hoặc import file Excel."
          />
        ) : filteredProducts.length === 0 ? (
          <EmptyState icon={<Search size={28} />} title="Không có sản phẩm nào trong danh mục này" />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredProducts.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                learned={progress.daHocSanPham.includes(p.id)}
                onOpen={() => setOpenProduct(p)}
              />
            ))}
          </div>
        )
      ) : (
        /* ======= Tab Chương trình tháng ======= */
        programs.length === 0 ? (
          <EmptyState
            icon={<CalendarDays size={32} />}
            title="Chưa có dữ liệu để học"
            description="Vào tab Quản lý dữ liệu để thêm chương trình tháng hoặc import file Excel."
          />
        ) : filteredPrograms.length === 0 ? (
          <EmptyState
            icon={<CalendarDays size={28} />}
            title={`Chưa có chương trình nào ${month === 'all' ? '' : 'cho ' + formatMonthVN(month)}`}
            description="Thử chọn tháng khác hoặc nhập dữ liệu mới."
          />
        ) : (
          <div className="space-y-3">
            {filteredPrograms.map((c) => (
              <ProgramCard
                key={c.id}
                program={c}
                learned={progress.daHocChuongTrinh.includes(c.id)}
                onOpen={() => setOpenProgram(c)}
                onToggle={() => onToggleProgram(c.id)}
              />
            ))}
          </div>
        )
      )}

      {/* ======= Modal chi tiết sản phẩm ======= */}
      <Modal
        open={openProduct !== null}
        onClose={() => setOpenProduct(null)}
        title="Chi tiết sản phẩm"
        size="lg"
        footer={
          openProduct && (
            <LearnToggle
              learned={progress.daHocSanPham.includes(openProduct.id)}
              onClick={() => {
                onToggleProduct(openProduct.id);
                setOpenProduct(null);
              }}
            />
          )
        }
      >
        {openProduct && (
          <div className="space-y-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="bg-indigo-50 text-indigo-600">{openProduct.danhMuc}</Badge>
                <span className="text-xs text-slate-400">Mã: {openProduct.maSp}</span>
                {progress.daHocSanPham.includes(openProduct.id) && (
                  <Badge className="bg-emerald-100 text-emerald-700">
                    <Check size={12} /> Đã nắm rõ
                  </Badge>
                )}
              </div>
              <h4 className="mt-2 text-lg font-bold text-slate-800">{openProduct.tenSp}</h4>
              <p className="mt-1 text-xl font-bold text-emerald-600">
                {formatVND(openProduct.giaNiemyet)}
              </p>
            </div>

            {openProduct.usp.length > 0 && (
              <div>
                <h3 className="flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                  <Check size={15} className="text-emerald-500" /> Điểm nổi bật (USP)
                </h3>
              <ul className="mt-2 space-y-1.5">
                {openProduct.usp.map((u, i) => (
                  <li key={i} className="flex gap-2 text-sm text-slate-600">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                    {u}
                  </li>
                ))}
              </ul>
            </div>
            )}

            {openProduct.khachHangMucTieu && (
              <div>
                <h3 className="flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                  <Users size={15} className="text-sky-500" /> Khách hàng mục tiêu
                </h3>
                <p className="mt-1.5 text-sm text-slate-600">{openProduct.khachHangMucTieu}</p>
              </div>
            )}

            {openProduct.faq && (
              <div className="rounded-xl bg-slate-50 p-3.5">
                <h3 className="flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                  <HelpCircle size={15} className="text-amber-500" /> Câu hỏi thường gặp / Xử lý từ chối
                </h3>
                <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                  {openProduct.faq}
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* ======= Modal chi tiết chương trình ======= */}
      <Modal
        open={openProgram !== null}
        onClose={() => setOpenProgram(null)}
        title="Chi tiết chương trình"
        size="lg"
        footer={
          openProgram && (
            <LearnToggle
              learned={progress.daHocChuongTrinh.includes(openProgram.id)}
              onClick={() => {
                onToggleProgram(openProgram.id);
                setOpenProgram(null);
              }}
            />
          )
        }
      >
        {openProgram && <ProgramDetail program={openProgram} />}
      </Modal>
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cx(
        'rounded-full px-3.5 py-1.5 text-xs font-medium transition',
        active
          ? 'bg-indigo-600 text-white shadow-sm'
          : 'border border-slate-200 bg-white text-slate-600 hover:border-indigo-300'
      )}
    >
      {children}
    </button>
  );
}

function LearnToggle({ learned, onClick }: { learned: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={cx(
        'flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition',
        learned
          ? 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
          : 'bg-emerald-600 text-white hover:bg-emerald-700'
      )}
    >
      <Check size={16} />
      {learned ? 'Đã nắm rõ - Bỏ đánh dấu' : 'Đánh dấu đã nắm rõ'}
    </button>
  );
}

function ProgramDetail({ program }: { program: MonthlyProgram }) {
  const status = getProgramStatus(program);
  const meta = PROGRAM_STATUS_META[status];
  return (
    <div className="space-y-4">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge className={meta.badgeClass}>
            <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
            {meta.label}
          </Badge>
          <Badge className={programTypeBadgeClass(program.loai)}>{program.loai}</Badge>
          <Badge className="bg-slate-100 text-slate-600">{formatMonthVN(program.thang)}</Badge>
        </div>
        <h4 className="mt-2 text-lg font-bold text-slate-800">{program.tenChuongTrinh}</h4>
        {(program.ngayBatDau || program.ngayKetThuc) && (
          <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
            <CalendarDays size={14} />
            {program.ngayBatDau ? formatDateVN(program.ngayBatDau) : '...'} →{' '}
            {program.ngayKetThuc ? formatDateVN(program.ngayKetThuc) : '...'}
          </p>
        )}
      </div>

      {program.spApDung.length > 0 && (
        <div>
          <h5 className="text-sm font-semibold text-slate-700">Sản phẩm áp dụng</h5>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {program.spApDung.map((s, i) => (
              <Badge key={i} className="bg-indigo-50 text-indigo-600">
                {s}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {program.chiTietCoChe && (
        <div>
          <h5 className="text-sm font-semibold text-slate-700">Chi tiết cơ chế</h5>
          <p className="mt-1 text-sm leading-relaxed text-slate-600">{program.chiTietCoChe}</p>
        </div>
      )}

      {program.dieuKienLuuY && (
        <div className="rounded-xl bg-amber-50 p-3.5">
          <h5 className="text-sm font-semibold text-amber-800">Điều kiện & Lưu ý</h5>
          <p className="mt-1 text-sm leading-relaxed text-amber-700">{program.dieuKienLuuY}</p>
        </div>
      )}
    </div>
  );
}

function ProductCard({
  product,
  learned,
  onOpen,
}: {
  product: Product;
  learned: boolean;
  onOpen: () => void;
}) {
  return (
    <button
      onClick={onOpen}
      className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-2">
        <Badge className="bg-indigo-50 text-indigo-600">{product.danhMuc}</Badge>
        {learned && (
          <Badge className="bg-emerald-100 text-emerald-700">
            <Check size={12} /> Đã nắm rõ
          </Badge>
        )}
      </div>
      <h3 className="mt-3 font-semibold text-slate-800 group-hover:text-indigo-700">
        {product.tenSp}
      </h3>
      <p className="mt-0.5 text-xs text-slate-400">Mã: {product.maSp}</p>
      <p className="mt-3 text-lg font-bold text-emerald-600">{formatVND(product.giaNiemyet)}</p>
      {product.usp[0] && (
        <p className="mt-2 line-clamp-2 text-xs text-slate-500">✦ {product.usp[0]}</p>
      )}
      <span className="mt-3 text-xs font-medium text-indigo-600">Xem chi tiết →</span>
    </button>
  );
}

function ProgramCard({
  program,
  learned,
  onOpen,
  onToggle,
}: {
  program: MonthlyProgram;
  learned: boolean;
  onOpen: () => void;
  onToggle: () => void;
}) {
  const status = getProgramStatus(program);
  const meta = PROGRAM_STATUS_META[status];
  return (
    <div
      className={cx(
        'rounded-2xl border bg-white p-4 shadow-sm transition sm:p-5',
        learned ? 'border-emerald-200' : 'border-slate-200'
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        <Badge className={meta.badgeClass}>
          <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
          {meta.label}
        </Badge>
        <Badge className={programTypeBadgeClass(program.loai)}>{program.loai}</Badge>
        <Badge className="bg-slate-100 text-slate-600">{formatMonthVN(program.thang)}</Badge>
        {learned && (
          <Badge className="bg-emerald-100 text-emerald-700">
            <Check size={12} /> Đã nắm rõ
          </Badge>
        )}
      </div>

      <button onClick={onOpen} className="mt-2.5 block w-full text-left">
        <h3 className="font-semibold text-slate-800 hover:text-indigo-700">
          {program.tenChuongTrinh}
        </h3>
        {(program.ngayBatDau || program.ngayKetThuc) && (
          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
            <CalendarDays size={13} />
            {program.ngayBatDau ? formatDateVN(program.ngayBatDau) : '...'} →{' '}
            {program.ngayKetThuc ? formatDateVN(program.ngayKetThuc) : '...'}
          </p>
        )}
        {program.chiTietCoChe && (
          <p className="mt-1.5 line-clamp-2 text-sm text-slate-500">{program.chiTietCoChe}</p>
        )}
      </button>

      {program.spApDung.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {program.spApDung.map((s, i) => (
            <Badge key={i} className="bg-indigo-50 text-indigo-600">
              {s}
            </Badge>
          ))}
        </div>
      )}

      <div className="mt-3.5 flex gap-2">
        <button
          onClick={onToggle}
          className={cx(
            'flex-1 rounded-xl px-3 py-2 text-xs font-semibold transition sm:flex-none sm:px-4',
            learned
              ? 'border border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
              : 'bg-emerald-600 text-white hover:bg-emerald-700'
          )}
        >
          {learned ? 'Bỏ đánh dấu' : '✓ Đánh dấu đã nắm rõ'}
        </button>
        <button
          onClick={onOpen}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
        >
          Chi tiết
        </button>
      </div>
    </div>
  );
}