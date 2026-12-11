import { useState } from 'react';
import { CalendarDays, Package, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { LearningProgress, MonthlyProgram, Product } from '../../types';
import { BackupFile } from '../../data/storageService';
import { ImportMode } from '../../utils/importService';
import { Badge, EmptyState, Modal, cx, useToast } from '../ui';
import {
  PROGRAM_STATUS_META,
  formatDateVN,
  formatMonthVN,
  formatVND,
  getProgramStatus,
  isValidMonth,
  normalizeDateInput,
  parsePrice,
  programTypeBadgeClass,
  uid,
} from '../../utils/format';
import ImportExport from './ImportExport';

interface Props {
  products: Product[];
  programs: MonthlyProgram[];
  progress: LearningProgress;
  onProductsChange: (list: Product[]) => void;
  onProgramsChange: (list: MonthlyProgram[]) => void;
  onImport: (rows: { products: Product[]; programs: MonthlyProgram[] }, mode: ImportMode) => void;
  onRestoreBackup: (backup: BackupFile) => void;
  onClearAll: () => void;
  onRestoreSeed: () => void;
}

type AdminTab = 'products' | 'programs' | 'data';

interface ProductDraft {
  maSp: string;
  tenSp: string;
  danhMuc: string;
  gia: string;
  usp: string;
  khachHang: string;
  faq: string;
}

interface ProgramDraft {
  thang: string;
  ten: string;
  loai: string;
  spApDung: string;
  coChe: string;
  dieuKien: string;
  batDau: string;
  ketThuc: string;
}

const EMPTY_PRODUCT_DRAFT: ProductDraft = {
  maSp: '',
  tenSp: '',
  danhMuc: '',
  gia: '',
  usp: '',
  khachHang: '',
  faq: '',
};

const EMPTY_PROGRAM_DRAFT: ProgramDraft = {
  thang: '',
  ten: '',
  loai: 'Khuyến mãi',
  spApDung: '',
  coChe: '',
  dieuKien: '',
  batDau: '',
  ketThuc: '',
};

export default function AdminPanel({
  products,
  programs,
  progress,
  onProductsChange,
  onProgramsChange,
  onImport,
  onRestoreBackup,
  onClearAll,
  onRestoreSeed,
}: Props) {
  const toast = useToast();
  const [tab, setTab] = useState<AdminTab>('products');

  // ----- State form sản phẩm -----
  const [productFormOpen, setProductFormOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [productDraft, setProductDraft] = useState<ProductDraft>(EMPTY_PRODUCT_DRAFT);
  const [productErrors, setProductErrors] = useState<Record<string, string>>({});

  // ----- State form chương trình -----
  const [programFormOpen, setProgramFormOpen] = useState(false);
  const [editingProgramId, setEditingProgramId] = useState<string | null>(null);
  const [programDraft, setProgramDraft] = useState<ProgramDraft>(EMPTY_PROGRAM_DRAFT);
  const [programErrors, setProgramErrors] = useState<Record<string, string>>({});

  // ----- State xác nhận xóa -----
  const [deleting, setDeleting] = useState<{ kind: 'product' | 'program'; id: string; name: string } | null>(
    null
  );

  // ================== SẢN PHẨM ==================

  const openAddProduct = () => {
    setEditingProductId(null);
    setProductDraft(EMPTY_PRODUCT_DRAFT);
    setProductErrors({});
    setProductFormOpen(true);
  };

  const openEditProduct = (p: Product) => {
    setEditingProductId(p.id);
    setProductDraft({
      maSp: p.maSp,
      tenSp: p.tenSp,
      danhMuc: p.danhMuc,
      gia: p.giaNiemyet ? String(p.giaNiemyet) : '',
      usp: p.usp.join('; '),
      khachHang: p.khachHangMucTieu,
      faq: p.faq,
    });
    setProductErrors({});
    setProductFormOpen(true);
  };

  const submitProduct = () => {
    const errors: Record<string, string> = {};
    if (!productDraft.maSp.trim()) errors.maSp = 'Không được để trống Mã SP';
    if (!productDraft.tenSp.trim()) errors.tenSp = 'Không được để trống Tên SP';
    const duplicate = products.some(
      (p) =>
        p.id !== editingProductId &&
        p.maSp.trim().toLowerCase() === productDraft.maSp.trim().toLowerCase()
    );
    if (productDraft.maSp.trim() && duplicate) errors.maSp = 'Mã SP đã tồn tại';

    let gia = 0;
    if (productDraft.gia.trim()) {
      const parsed = parsePrice(productDraft.gia);
      if (parsed === null) errors.gia = 'Giá không hợp lệ (VD: 185000 hoặc 185.000)';
      else gia = parsed;
    }

    setProductErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const product: Product = {
      id: editingProductId ?? uid(),
      maSp: productDraft.maSp.trim(),
      tenSp: productDraft.tenSp.trim(),
      danhMuc: productDraft.danhMuc.trim() || 'Khác',
      giaNiemyet: gia,
      usp: productDraft.usp
        .split(';')
        .map((s) => s.trim())
        .filter(Boolean),
      khachHangMucTieu: productDraft.khachHang.trim(),
      faq: productDraft.faq.trim(),
    };

    if (editingProductId) {
      onProductsChange(products.map((p) => (p.id === editingProductId ? product : p)));
      toast('Đã cập nhật sản phẩm');
    } else {
      onProductsChange([...products, product]);
      toast('Đã thêm sản phẩm mới');
    }
    setProductFormOpen(false);
  };

  // ================== CHƯƠNG TRÌNH ==================

  const openAddProgram = () => {
    setEditingProgramId(null);
    setProgramDraft(EMPTY_PROGRAM_DRAFT);
    setProgramErrors({});
    setProgramFormOpen(true);
  };

  const openEditProgram = (c: MonthlyProgram) => {
    setEditingProgramId(c.id);
    setProgramDraft({
      thang: c.thang,
      ten: c.tenChuongTrinh,
      loai: c.loai,
      spApDung: c.spApDung.join('; '),
      coChe: c.chiTietCoChe,
      dieuKien: c.dieuKienLuuY,
      batDau: c.ngayBatDau,
      ketThuc: c.ngayKetThuc,
    });
    setProgramErrors({});
    setProgramFormOpen(true);
  };

  const submitProgram = () => {
    const errors: Record<string, string> = {};
    if (!programDraft.ten.trim()) errors.ten = 'Không được để trống Tên chương trình';
    if (!programDraft.thang.trim()) errors.thang = 'Không được để trống Tháng';
    else if (!isValidMonth(programDraft.thang.trim())) errors.thang = 'Tháng phải theo định dạng YYYY-MM';

    const batDau = normalizeDateInput(programDraft.batDau);
    const ketThuc = normalizeDateInput(programDraft.ketThuc);
    if (programDraft.batDau.trim() && !batDau) errors.batDau = 'Ngày bắt đầu không hợp lệ';
    if (programDraft.ketThuc.trim() && !ketThuc) errors.ketThuc = 'Ngày kết thúc không hợp lệ';
    if (batDau && ketThuc && ketThuc < batDau) {
      errors.ketThuc = 'Ngày kết thúc không được trước Ngày bắt đầu';
    }

    setProgramErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const program: MonthlyProgram = {
      id: editingProgramId ?? uid(),
      thang: programDraft.thang.trim(),
      tenChuongTrinh: programDraft.ten.trim(),
      loai: programDraft.loai.trim() || 'Khuyến mãi',
      spApDung: programDraft.spApDung
        .split(';')
        .map((s) => s.trim())
        .filter(Boolean),
      chiTietCoChe: programDraft.coChe.trim(),
      dieuKienLuuY: programDraft.dieuKien.trim(),
      ngayBatDau: batDau,
      ngayKetThuc: ketThuc,
    };

    if (editingProgramId) {
      onProgramsChange(programs.map((c) => (c.id === editingProgramId ? program : c)));
      toast('Đã cập nhật chương trình');
    } else {
      onProgramsChange([...programs, program]);
      toast('Đã thêm chương trình mới');
    }
    setProgramFormOpen(false);
  };

  // ================== XÓA ==================

  const confirmDelete = () => {
    if (!deleting) return;
    if (deleting.kind === 'product') {
      onProductsChange(products.filter((p) => p.id !== deleting.id));
      toast('Đã xóa sản phẩm');
    } else {
      onProgramsChange(programs.filter((c) => c.id !== deleting.id));
      toast('Đã xóa chương trình');
    }
    setDeleting(null);
  };

  const thClass = 'px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-500';
  const tdClass = 'px-3 py-3 text-sm text-slate-700';

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-800 sm:text-2xl">Quản lý dữ liệu</h2>
        <p className="mt-1 text-sm text-slate-500">
          Nhập liệu thủ công, import Excel hàng loạt và xuất dữ liệu backup
        </p>
      </div>

      {/* Sub tabs */}
      <div className="inline-flex flex-wrap rounded-xl bg-slate-200/70 p-1">
        {(
          [
            { id: 'products', label: `Sản phẩm (${products.length})`, icon: Package },
            { id: 'programs', label: `Chương trình (${programs.length})`, icon: CalendarDays },
            { id: 'data', label: 'Import / Export', icon: Upload },
          ] as { id: AdminTab; label: string; icon: typeof Package }[]
        ).map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cx(
                'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium transition',
                tab === t.id ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              )}
            >
              <Icon size={15} /> {t.label}
            </button>
          );
        })}
      </div>

      {/* ===== Tab sản phẩm ===== */}
      {tab === 'products' && (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3.5 sm:px-5">
            <h3 className="text-sm font-semibold text-slate-700">Danh sách sản phẩm</h3>
            <button
              onClick={openAddProduct}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
            >
              <Plus size={16} /> Thêm sản phẩm
            </button>
          </div>

          {products.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={<Package size={30} />}
                title="Chưa có sản phẩm nào"
                description="Thêm thủ công hoặc dùng tab Import / Export để nhập hàng loạt từ Excel."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px]">
                <thead className="border-b border-slate-100 bg-slate-50/60">
                  <tr>
                    <th className={thClass}>Mã SP</th>
                    <th className={thClass}>Tên SP</th>
                    <th className={thClass}>Danh mục</th>
                    <th className={thClass}>Giá niêm yết</th>
                    <th className={cx(thClass, 'text-right')}>Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map((p) => (
                    <tr key={p.id} className="transition hover:bg-slate-50/70">
                      <td className={cx(tdClass, 'font-mono text-xs')}>{p.maSp}</td>
                      <td className={cx(tdClass, 'font-medium')}>{p.tenSp}</td>
                      <td className={tdClass}>
                        <Badge className="bg-indigo-50 text-indigo-600">{p.danhMuc}</Badge>
                      </td>
                      <td className={cx(tdClass, 'font-semibold text-emerald-600')}>
                        {formatVND(p.giaNiemyet)}
                      </td>
                      <td className={cx(tdClass, 'text-right')}>
                        <div className="inline-flex gap-1">
                          <button
                            onClick={() => openEditProduct(p)}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                            aria-label={`Sửa ${p.tenSp}`}
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            onClick={() => setDeleting({ kind: 'product', id: p.id, name: p.tenSp })}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                            aria-label={`Xóa ${p.tenSp}`}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ===== Tab chương trình ===== */}
      {tab === 'programs' && (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3.5 sm:px-5">
            <h3 className="text-sm font-semibold text-slate-700">Danh sách chương trình tháng</h3>
            <button
              onClick={openAddProgram}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
            >
              <Plus size={16} /> Thêm chương trình
            </button>
          </div>

          {programs.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={<CalendarDays size={30} />}
                title="Chưa có chương trình nào"
                description="Thêm thủ công hoặc import từ file Excel ở tab Import / Export."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px]">
                <thead className="border-b border-slate-100 bg-slate-50/60">
                  <tr>
                    <th className={thClass}>Tháng</th>
                    <th className={thClass}>Tên chương trình</th>
                    <th className={thClass}>Loại</th>
                    <th className={thClass}>Thời gian</th>
                    <th className={thClass}>Trạng thái</th>
                    <th className={cx(thClass, 'text-right')}>Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {programs.map((c) => {
                    const status = getProgramStatus(c);
                    const meta = PROGRAM_STATUS_META[status];
                    return (
                      <tr key={c.id} className="transition hover:bg-slate-50/70">
                        <td className={cx(tdClass, 'whitespace-nowrap font-mono text-xs')}>
                          {formatMonthVN(c.thang)}
                        </td>
                        <td className={cx(tdClass, 'font-medium')}>{c.tenChuongTrinh}</td>
                        <td className={tdClass}>
                          <Badge className={programTypeBadgeClass(c.loai)}>{c.loai}</Badge>
                        </td>
                        <td className={cx(tdClass, 'whitespace-nowrap text-xs text-slate-500')}>
                          {c.ngayBatDau ? formatDateVN(c.ngayBatDau) : '...'} →{' '}
                          {c.ngayKetThuc ? formatDateVN(c.ngayKetThuc) : '...'}
                        </td>
                        <td className={tdClass}>
                          <Badge className={meta.badgeClass}>
                            <span className={cx('h-1.5 w-1.5 rounded-full', meta.dotClass)} />
                            {meta.label}
                          </Badge>
                        </td>
                        <td className={cx(tdClass, 'text-right')}>
                          <div className="inline-flex gap-1">
                            <button
                              onClick={() => openEditProgram(c)}
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                              aria-label={`Sửa ${c.tenChuongTrinh}`}
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              onClick={() =>
                                setDeleting({ kind: 'program', id: c.id, name: c.tenChuongTrinh })
                              }
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                              aria-label={`Xóa ${c.tenChuongTrinh}`}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ===== Tab import/export ===== */}
      {tab === 'data' && (
        <ImportExport
          products={products}
          programs={programs}
          progress={progress}
          onImport={onImport}
          onRestoreBackup={onRestoreBackup}
          onClearAll={onClearAll}
          onRestoreSeed={onRestoreSeed}
        />
      )}

      {/* ===== Modal form sản phẩm ===== */}
      <Modal
        open={productFormOpen}
        onClose={() => setProductFormOpen(false)}
        title={editingProductId ? 'Sửa sản phẩm' : 'Thêm sản phẩm mới'}
        size="lg"
        footer={
          <div className="flex justify-end gap-2">
            <button
              onClick={() => setProductFormOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              onClick={submitProduct}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Lưu sản phẩm
            </button>
          </div>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Mã SP *" error={productErrors.maSp}>
            <input
              value={productDraft.maSp}
              onChange={(e) => setProductDraft({ ...productDraft, maSp: e.target.value })}
              placeholder="VD: SP006"
              className={inputClass(productErrors.maSp)}
            />
          </FormField>
          <FormField label="Danh mục" error={undefined}>
            <input
              value={productDraft.danhMuc}
              onChange={(e) => setProductDraft({ ...productDraft, danhMuc: e.target.value })}
              placeholder="VD: Cà phê"
              className={inputClass()}
            />
          </FormField>
          <FormField label="Tên SP *" error={productErrors.tenSp} full>
            <input
              value={productDraft.tenSp}
              onChange={(e) => setProductDraft({ ...productDraft, tenSp: e.target.value })}
              placeholder="VD: Cà phê rang mộc Mộc Nâu 500g"
              className={inputClass(productErrors.tenSp)}
            />
          </FormField>
          <FormField label="Giá niêm yết (VND)" error={productErrors.gia}>
            <input
              value={productDraft.gia}
              onChange={(e) => setProductDraft({ ...productDraft, gia: e.target.value })}
              placeholder="VD: 185000 hoặc 185.000"
              className={inputClass(productErrors.gia)}
            />
          </FormField>
          <FormField label="Điểm nổi bật USP (cách nhau bởi dấu ;)" error={undefined} full>
            <textarea
              value={productDraft.usp}
              onChange={(e) => setProductDraft({ ...productDraft, usp: e.target.value })}
              rows={2}
              placeholder="USP 1; USP 2; USP 3"
              className={inputClass()}
            />
          </FormField>
          <FormField label="Khách hàng mục tiêu" error={undefined} full>
            <input
              value={productDraft.khachHang}
              onChange={(e) => setProductDraft({ ...productDraft, khachHang: e.target.value })}
              placeholder="VD: Dân văn phòng 25-40 tuổi"
              className={inputClass()}
            />
          </FormField>
          <FormField label="Câu hỏi thường gặp (FAQ)" error={undefined} full>
            <textarea
              value={productDraft.faq}
              onChange={(e) => setProductDraft({ ...productDraft, faq: e.target.value })}
              rows={3}
              placeholder={'Q: ...\nA: ...'}
              className={inputClass()}
            />
          </FormField>
        </div>
      </Modal>

      {/* ===== Modal form chương trình ===== */}
      <Modal
        open={programFormOpen}
        onClose={() => setProgramFormOpen(false)}
        title={editingProgramId ? 'Sửa chương trình' : 'Thêm chương trình mới'}
        size="lg"
        footer={
          <div className="flex justify-end gap-2">
            <button
              onClick={() => setProgramFormOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              onClick={submitProgram}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Lưu chương trình
            </button>
          </div>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Tháng (YYYY-MM) *" error={programErrors.thang}>
            <input
              type="month"
              value={programDraft.thang}
              onChange={(e) => setProgramDraft({ ...programDraft, thang: e.target.value })}
              className={inputClass(programErrors.thang)}
            />
          </FormField>
          <FormField label="Loại" error={undefined}>
            <select
              value={programDraft.loai}
              onChange={(e) => setProgramDraft({ ...programDraft, loai: e.target.value })}
              className={inputClass()}
            >
              <option value="Khuyến mãi">Khuyến mãi</option>
              <option value="Ra mắt">Ra mắt</option>
              <option value="Thi đua">Thi đua</option>
            </select>
          </FormField>
          <FormField label="Tên chương trình *" error={programErrors.ten} full>
            <input
              value={programDraft.ten}
              onChange={(e) => setProgramDraft({ ...programDraft, ten: e.target.value })}
              placeholder="VD: Tuần lễ cà phê Việt"
              className={inputClass(programErrors.ten)}
            />
          </FormField>
          <FormField label="SP áp dụng (cách nhau bởi dấu ;)" error={undefined} full>
            <input
              value={programDraft.spApDung}
              onChange={(e) => setProgramDraft({ ...programDraft, spApDung: e.target.value })}
              placeholder="VD: SP001 - Cà phê Mộc Nâu; SP005 - Set quà"
              className={inputClass()}
            />
          </FormField>
          <FormField label="Chi tiết cơ chế" error={undefined} full>
            <textarea
              value={programDraft.coChe}
              onChange={(e) => setProgramDraft({ ...programDraft, coChe: e.target.value })}
              rows={2}
              placeholder="VD: Mua 2 tặng 1..."
              className={inputClass()}
            />
          </FormField>
          <FormField label="Điều kiện & Lưu ý" error={undefined} full>
            <textarea
              value={programDraft.dieuKien}
              onChange={(e) => setProgramDraft({ ...programDraft, dieuKien: e.target.value })}
              rows={2}
              className={inputClass()}
            />
          </FormField>
          <FormField label="Ngày bắt đầu" error={programErrors.batDau}>
            <input
              type="date"
              value={programDraft.batDau}
              onChange={(e) => setProgramDraft({ ...programDraft, batDau: e.target.value })}
              className={inputClass(programErrors.batDau)}
            />
          </FormField>
          <FormField label="Ngày kết thúc" error={programErrors.ketThuc}>
            <input
              type="date"
              value={programDraft.ketThuc}
              onChange={(e) => setProgramDraft({ ...programDraft, ketThuc: e.target.value })}
              className={inputClass(programErrors.ketThuc)}
            />
          </FormField>
        </div>
      </Modal>

      {/* ===== Modal xác nhận xóa ===== */}
      <Modal
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        title="Xác nhận xóa"
        footer={
          <div className="flex justify-end gap-2">
            <button
              onClick={() => setDeleting(null)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              onClick={confirmDelete}
              className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700"
            >
              Xóa vĩnh viễn
            </button>
          </div>
        }
      >
        <p className="text-sm text-slate-600">
          Bạn có chắc muốn xóa{' '}
          <b>
            {deleting?.kind === 'product' ? 'sản phẩm' : 'chương trình'} "{deleting?.name}"
          </b>{' '}
          khỏi hệ thống? Hành động này không thể hoàn tác.
        </p>
      </Modal>
    </div>
  );
}

function inputClass(error?: string): string {
  return cx(
    'w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:ring-2',
    error
      ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100'
      : 'border-slate-200 focus:border-indigo-400 focus:ring-indigo-100'
  );
}

function FormField({
  label,
  error,
  full,
  children,
}: {
  label: string;
  error?: string;
  full?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={full ? 'sm:col-span-2' : ''}>
      <label className="mb-1.5 block text-xs font-semibold text-slate-600">{label}</label>
      {children}
      {error && <p className="mt-1 text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}