import { ArrowRight, CalendarDays, CheckCircle2, GraduationCap, Package, Trophy } from 'lucide-react';
import { AppTab, LearningProgress, MonthlyProgram, Product } from '../types';
import { Badge, ProgressBar } from './ui';
import {
  PROGRAM_STATUS_META,
  currentMonthStr,
  formatMonthVN,
  getProgramStatus,
} from '../utils/format';

interface Props {
  products: Product[];
  programs: MonthlyProgram[];
  progress: LearningProgress;
  onNavigate: (tab: AppTab) => void;
}

function StatCard({
  icon,
  label,
  value,
  sub,
  iconClass,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
  iconClass: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-center gap-3">
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconClass}`}>
          {icon}
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-slate-400">{label}</p>
          <p className="text-xl font-bold text-slate-800">{value}</p>
        </div>
      </div>
      {sub && <p className="mt-2 text-xs text-slate-500">{sub}</p>}
    </div>
  );
}

export default function Dashboard({ products, programs, progress, onNavigate }: Props) {
  const month = currentMonthStr();
  const programsThisMonth = programs.filter((p) => p.thang === month);
  const activeCount = programs.filter((p) => getProgramStatus(p) === 'active').length;

  const pctProducts = products.length
    ? Math.round((progress.daHocSanPham.length / products.length) * 100)
    : 0;
  const pctPrograms = programs.length
    ? Math.round((progress.daHocChuongTrinh.length / programs.length) * 100)
    : 0;

  const recentScores = [...progress.diemQuiz].slice(-5).reverse();
  const noData = products.length === 0 && programs.length === 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-800 sm:text-2xl">Tổng quan</h2>
        <p className="mt-1 text-sm text-slate-500">
          {formatMonthVN(month)} - Theo dõi tiến độ học tập và chương trình đang chạy
        </p>
      </div>

      {noData && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Chưa có dữ liệu. Vào tab <b>Quản lý dữ liệu</b> để thêm sản phẩm / chương trình hoặc
          import file Excel.
        </div>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          icon={<Package size={20} className="text-indigo-600" />}
          iconClass="bg-indigo-50"
          label="Tổng sản phẩm"
          value={String(products.length)}
          sub="Đang có trong hệ thống"
        />
        <StatCard
          icon={<CalendarDays size={20} className="text-sky-600" />}
          iconClass="bg-sky-50"
          label={`Chương trình ${formatMonthVN(month)}`}
          value={String(programsThisMonth.length)}
          sub={`${activeCount} chương trình đang chạy`}
        />
        <StatCard
          icon={<CheckCircle2 size={20} className="text-emerald-600" />}
          iconClass="bg-emerald-50"
          label="Đã nắm rõ sản phẩm"
          value={`${progress.daHocSanPham.length}/${products.length}`}
          sub={`${pctProducts}% tiến độ`}
        />
        <StatCard
          icon={<GraduationCap size={20} className="text-violet-600" />}
          iconClass="bg-violet-50"
          label="Đã nắm rõ chương trình"
          value={`${progress.daHocChuongTrinh.length}/${programs.length}`}
          sub={`${pctPrograms}% tiến độ`}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Tiến độ học */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <h3 className="text-sm font-semibold text-slate-700">Tiến độ học tập</h3>

          <div className="mt-4 space-y-4">
            <div>
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <span className="text-slate-600">Sản phẩm</span>
                <span className="font-semibold text-slate-800">{pctProducts}%</span>
              </div>
              <ProgressBar value={pctProducts} barClass="bg-indigo-500" />
            </div>
            <div>
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <span className="text-slate-600">Chương trình tháng</span>
                <span className="font-semibold text-slate-800">{pctPrograms}%</span>
              </div>
              <ProgressBar value={pctPrograms} barClass="bg-violet-500" />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <button
              onClick={() => onNavigate('knowledge')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
            >
              Học & Tra cứu <ArrowRight size={15} />
            </button>
            <button
              onClick={() => onNavigate('practice')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <GraduationCap size={15} /> Luyện Flashcard & Quiz
            </button>
          </div>
        </div>

        {/* Điểm quiz gần đây */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <Trophy size={16} className="text-amber-500" /> Kết quả Quiz gần đây
          </h3>
          {recentScores.length === 0 ? (
            <p className="mt-3 text-sm text-slate-400">
              Chưa có lần làm Quiz nào. Vào tab Luyện tập để bắt đầu!
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {recentScores.map((s) => {
                const pct = s.soCau ? Math.round((s.soCauDung / s.soCau) * 100) : 0;
                return (
                  <li
                    key={s.id}
                    className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-sm"
                  >
                    <span className="text-slate-500">
                      {new Date(s.ngay).toLocaleDateString('vi-VN')}{' '}
                      {new Date(s.ngay).toLocaleTimeString('vi-VN', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    <Badge
                      className={
                        pct >= 80
                          ? 'bg-emerald-100 text-emerald-700'
                          : pct >= 50
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-rose-100 text-rose-700'
                      }
                    >
                      {s.soCauDung}/{s.soCau} - {pct}%
                    </Badge>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Chương trình tháng này */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-700">
            Chương trình {formatMonthVN(month)}
          </h3>
          <button
            onClick={() => onNavigate('knowledge')}
            className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            Xem tất cả →
          </button>
        </div>

        {programsThisMonth.length === 0 ? (
          <p className="mt-3 text-sm text-slate-400">
            Tháng này chưa có chương trình nào được nhập.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100">
            {programsThisMonth.slice(0, 4).map((c) => {
              const status = getProgramStatus(c);
              const meta = PROGRAM_STATUS_META[status];
              return (
                <li key={c.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-700">{c.tenChuongTrinh}</p>
                    <p className="text-xs text-slate-400">
                      {c.loai} - {c.ngayBatDau && c.ngayKetThuc
                        ? `${c.ngayBatDau.split('-').reverse().join('/')} → ${c.ngayKetThuc.split('-').reverse().join('/')}`
                        : c.loai}
                    </p>
                  </div>
                  <Badge className={meta.badgeClass}>
                    <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
                    {meta.label}
                  </Badge>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}