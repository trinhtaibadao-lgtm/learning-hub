import { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  RefreshCw,
  Trash2,
  Upload,
  UploadCloud,
  X,
} from 'lucide-react';
import { LearningProgress, MonthlyProgram, Product } from '../../types';
import {
  BackupFile,
  buildBackup,
  isBackupFile,
  normalizeBackupProgress,
} from '../../data/storageService';
import {
  ImportFileResult,
  ImportMode,
  ParsedRowResult,
  parseImportFile,
} from '../../utils/importService';
import {
  downloadBackup,
  downloadTemplate,
  exportCsvProducts,
  exportCsvPrograms,
  exportExcel,
} from '../../utils/exportService';
import { cx, useToast } from '../ui';

interface Props {
  products: Product[];
  programs: MonthlyProgram[];
  progress: LearningProgress;
  onImport: (rows: { products: Product[]; programs: MonthlyProgram[] }, mode: ImportMode) => void;
  onRestoreBackup: (backup: BackupFile) => void;
  onClearAll: () => void;
  onRestoreSeed: () => void;
}

export default function ImportExport({
  products,
  programs,
  progress,
  onImport,
  onRestoreBackup,
  onClearAll,
  onRestoreSeed,
}: Props) {
  const toast = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const backupInputRef = useRef<HTMLInputElement>(null);

  const [parsed, setParsed] = useState<ImportFileResult | null>(null);
  const [parsing, setParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [mode, setMode] = useState<ImportMode>('append');
  const [dragActive, setDragActive] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const validRows = parsed?.rows.filter((r) => r.valid) ?? [];
  const invalidRows = parsed?.rows.filter((r) => !r.valid) ?? [];

  const handleFile = async (file: File) => {
    setParsing(true);
    setParseError(null);
    setParsed(null);
    try {
      const result = await parseImportFile(file);
      setParsed(result);
    } catch (e) {
      setParseError(e instanceof Error ? e.message : 'Không đọc được file. Vui lòng thử lại.');
    } finally {
      setParsing(false);
    }
  };

  const handleImport = () => {
    if (!parsed || validRows.length === 0) return;
    const newProducts = validRows.filter((r) => r.product).map((r) => r.product!) as Product[];
    const newPrograms = validRows.filter((r) => r.program).map((r) => r.program!) as MonthlyProgram[];
    onImport({ products: newProducts, programs: newPrograms }, mode);
    setParsed(null);
  };

  const handleBackupFile = async (file: File) => {
    try {
      const text = await file.text();
      const obj: unknown = JSON.parse(text);
      if (!isBackupFile(obj)) {
        toast('File backup không hợp lệ', 'error');
        return;
      }
      if (!window.confirm('Nhập backup sẽ GHI ĐÈ toàn bộ dữ liệu hiện tại trên trình duyệt này. Tiếp tục?')) {
        return;
      }
      onRestoreBackup({
        ...obj,
        progress: normalizeBackupProgress(obj.progress),
      });
      toast('Đã khôi phục dữ liệu từ file backup');
    } catch {
      toast('Không đọc được file JSON', 'error');
    }
  };

  const cardClass = 'rounded-2xl border border-slate-200 bg-white p-5 shadow-sm';

  return (
    <div className="space-y-5">
      {/* ===== B1: Tải file mẫu ===== */}
      <div className={cardClass}>
        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">1</span>
          Tải file Excel mẫu
        </h3>
        <p className="mt-2 text-sm text-slate-500">
          File mẫu gồm 2 sheet chuẩn: <b>San_Pham</b> (7 cột) và <b>Chuong_Trinh_Thang</b> (8 cột)
          đúng cấu trúc Data Mapping. điền dữ liệu vào rồi import lại ở bước 2.
        </p>
        <button
          onClick={downloadTemplate}
          className="mt-3 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
        >
          <FileSpreadsheet size={16} /> Tải file Excel mẫu (.xlsx)
        </button>
      </div>

      {/* ===== B2: Import ===== */}
      <div className={cardClass}>
        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">2</span>
          Nhập hàng loạt từ Excel / CSV
        </h3>

        {/* Drop zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            const file = e.dataTransfer.files?.[0];
            if (file) void handleFile(file);
          }}
          onClick={() => fileInputRef.current?.click()}
          className={cx(
            'mt-3 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition',
            dragActive
              ? 'border-indigo-400 bg-indigo-50'
              : 'border-slate-300 bg-slate-50/60 hover:border-indigo-300 hover:bg-indigo-50/40'
          )}
        >
          <UploadCloud size={30} className={dragActive ? 'text-indigo-500' : 'text-slate-400'} />
          <p className="mt-2 text-sm font-medium text-slate-600">
            Kéo thả file <b>.xlsx</b> / <b>.xls</b> / <b>.csv</b> vào đây
          </p>
          <p className="mt-0.5 text-xs text-slate-400">hoặc bấm để chọn file từ máy</p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv,.txt"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleFile(file);
              e.target.value = '';
            }}
          />
        </div>

        {parsing && <p className="mt-3 text-sm text-slate-500">Đang đọc file...</p>}
        {parseError && (
          <div className="mt-3 flex items-start gap-2 rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            <AlertTriangle size={16} className="mt-0.5 shrink-0" />
            {parseError}
          </div>
        )}

        {/* Preview */}
        {parsed && (
          <div className="mt-4 space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="font-medium text-slate-700">
                File: {parsed.fileName} - {parsed.rows.length} dòng đọc được:
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 size={12} /> {validRows.length} hợp lệ
              </span>
              {invalidRows.length > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                  <X size={12} /> {invalidRows.length} lỗi
                </span>
              )}
            </div>

            <RowPreview title="Sản phẩm" rows={parsed.rows.filter((r) => r.kind === 'product')} />
            <RowPreview title="Chương trình tháng" rows={parsed.rows.filter((r) => r.kind === 'program')} />

            {/* Chế độ import */}
            <div>
              <p className="mb-2 text-xs font-semibold text-slate-600">Chế độ nhập:</p>
              <div className="grid gap-2 sm:grid-cols-2">
                <ModeOption
                  active={mode === 'append'}
                  onClick={() => setMode('append')}
                  title="Thêm mới (nối tiếp)"
                  desc="Dữ liệu mới được cộng thêm vào dữ liệu hiện tại."
                />
                <ModeOption
                  active={mode === 'overwrite'}
                  onClick={() => setMode('overwrite')}
                  title="Ghi đè toàn bộ"
                  desc="Thay thế dữ liệu hiện tại bằng các dòng hợp lệ trong file (dòng lỗi bị bỏ qua)."
                />
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleImport}
                disabled={validRows.length === 0}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Upload size={15} /> Nhập {validRows.length} dòng hợp lệ
              </button>
              <button
                onClick={() => setParsed(null)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
              >
                Hủy
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ===== B3: Export ===== */}
      <div className={cardClass}>
        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">3</span>
          Xuất dữ liệu
        </h3>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <ExportButton
            icon={<FileSpreadsheet size={16} />}
            title="Excel (.xlsx)"
            desc="2 sheet San_Pham + Chuong_Trinh_Thang, căn cột sẵn"
            onClick={() => {
              exportExcel(products, programs);
              toast('Đã xuất file Excel');
            }}
          />
          <ExportButton
            icon={<FileText size={16} />}
            title="CSV Sản phẩm"
            desc="Chuẩn UTF-8 BOM, không lỗi font tiếng Việt"
            onClick={() => {
              exportCsvProducts(products);
              toast('Đã xuất CSV sản phẩm');
            }}
          />
          <ExportButton
            icon={<FileText size={16} />}
            title="CSV Chương trình"
            desc="Chuẩn UTF-8 BOM, mở Excel trực tiếp"
            onClick={() => {
              exportCsvPrograms(programs);
              toast('Đã xuất CSV chương trình');
            }}
          />
          <ExportButton
            icon={<Download size={16} />}
            title="JSON Backup"
            desc="Toàn bộ dữ liệu + tiến độ học (1 file)"
            onClick={() => {
              downloadBackup(buildBackup(products, programs, progress));
              toast('Đã xuất file backup JSON');
            }}
          />
        </div>

        <div className="mt-4 border-t border-slate-100 pt-4">
          <p className="text-xs font-semibold text-slate-600">Phục hồi từ file backup JSON:</p>
          <button
            onClick={() => backupInputRef.current?.click()}
            className="mt-2 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <Upload size={15} /> Chọn file backup (.json)
          </button>
          <input
            ref={backupInputRef}
            type="file"
            accept=".json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleBackupFile(file);
              e.target.value = '';
            }}
          />
        </div>
      </div>

      {/* ===== Vùng dữ liệu hệ thống ===== */}
      <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-5">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-rose-700">
          <AlertTriangle size={16} /> Vùng dữ liệu hệ thống
        </h3>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            onClick={onRestoreSeed}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-rose-50"
          >
            <RefreshCw size={15} /> Khôi phục dữ liệu mẫu
          </button>
          <button
            onClick={() => setConfirmClear(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-rose-700"
          >
            <Trash2 size={15} /> Xóa toàn bộ dữ liệu
          </button>
        </div>
        <p className="mt-2 text-xs text-rose-600/80">
          Dùng để test: sau khi xóa sạch, Quiz/Flashcard phải hiện "Chưa có dữ liệu để học" (không crash).
        </p>
      </div>

      {/* Modal xác nhận xóa toàn bộ */}
      {confirmClear && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" onClick={() => setConfirmClear(false)}>
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-base font-semibold text-slate-800">Xóa toàn bộ dữ liệu?</h3>
            <p className="mt-2 text-sm text-slate-600">
              Toàn bộ sản phẩm, chương trình và tiến độ học trên trình duyệt này sẽ bị xóa. Hãy xuất
              JSON Backup trước nếu cần giữ lại.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => setConfirmClear(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
              >
                Hủy
              </button>
              <button
                onClick={() => {
                  onClearAll();
                  setConfirmClear(false);
                }}
                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700"
              >
                xóa tất
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function RowPreview({ title, rows }: { title: string; rows: ParsedRowResult[] }) {
  if (rows.length === 0) return null;
  return (
    <div>
      <p className="mb-1.5 text-xs font-semibold text-slate-600">
        {title} ({rows.length} dòng)
      </p>
      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full min-w-[560px] text-sm">
          <tbody className="divide-y divide-slate-100">
            {rows.map((row, i) => (
              <tr key={i} className={row.valid ? 'bg-emerald-50/70' : 'bg-rose-50/70'}>
                <td className="w-8 px-2 py-2 align-top">
                  {row.valid ? (
                    <CheckCircle2 size={15} className="text-emerald-600" />
                  ) : (
                    <X size={15} className="text-rose-600" />
                  )}
                </td>
                <td className="px-2 py-2">
                  <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-slate-600">
                    {row.cells.filter(Boolean).map((cell, j) => (
                      <span key={j}>{cell}</span>
                    ))}
                  </div>
                  {!row.valid && (
                    <p className="mt-1 text-xs font-medium text-rose-600">
                      {row.errors.join(' - ')}
                    </p>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ModeOption({
  active,
  onClick,
  title,
  desc,
}: {
  active: boolean;
  onClick: () => void;
  title: string;
  desc: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cx(
        'rounded-xl border-2 p-3.5 text-left transition',
        active ? 'border-indigo-500 bg-indigo-50/60' : 'border-slate-200 bg-white hover:border-indigo-300'
      )}
    >
      <p className="text-sm font-semibold text-slate-800">{title}</p>
      <p className="mt-0.5 text-xs text-slate-500">{desc}</p>
    </button>
  );
}

function ExportButton({
  icon,
  title,
  desc,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3.5 text-left transition hover:border-indigo-300 hover:bg-indigo-50/40"
    >
      <span className="mt-0.5 text-indigo-600">{icon}</span>
      <span>
        <span className="block text-sm font-semibold text-slate-800">{title}</span>
        <span className="mt-0.5 block text-xs text-slate-500">{desc}</span>
      </span>
    </button>
  );
}