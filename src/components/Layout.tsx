import { ReactNode } from 'react';
import { BookOpen, Database, GraduationCap, LayoutDashboard, Sparkles } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { AppTab } from '../types';
import { cx } from './ui';

/** App Shell (Giai đoạn 2.3): Sidebar trên desktop / Bottom bar trên mobile */

const NAV_ITEMS: { id: AppTab; label: string; shortLabel: string; icon: LucideIcon }[] = [
  { id: 'dashboard', label: 'Tổng quan', shortLabel: 'Tổng quan', icon: LayoutDashboard },
  { id: 'knowledge', label: 'Học tập & Tra cứu', shortLabel: 'Tra cứu', icon: BookOpen },
  { id: 'practice', label: 'Luyện tập', shortLabel: 'Luyện tập', icon: GraduationCap },
  { id: 'admin', label: 'Quản lý dữ liệu', shortLabel: 'Dữ liệu', icon: Database },
];

export default function Layout({
  tab,
  onTabChange,
  children,
}: {
  tab: AppTab;
  onTabChange: (tab: AppTab) => void;
  children: ReactNode;
}) {
  const current = NAV_ITEMS.find((n) => n.id === tab);

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Sidebar desktop */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white">
            <Sparkles size={20} />
          </div>
          <div>
            <h1 className="text-sm font-bold leading-tight text-slate-800">Learning Hub</h1>
            <p className="text-xs text-slate-400">Sản phẩm & Chương trình</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={cx(
                  'flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition',
                  active
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                )}
              >
                <Icon size={18} className={active ? 'text-indigo-600' : 'text-slate-400'} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 px-5 py-4">
          <p className="text-xs text-slate-400">
            MVP v1.0 - Dữ liệu lưu trên trình duyệt (LocalStorage)
          </p>
        </div>
      </aside>

      {/* Nội dung chính */}
      <div className="lg:pl-64">
        {/* Header mobile */}
        <header className="sticky top-0 z-20 flex items-center gap-2.5 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-white">
            <Sparkles size={16} />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-bold text-slate-800">Learning Hub</h1>
            <p className="truncate text-xs text-slate-400">{current?.label}</p>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 pb-28 pt-5 sm:px-6 lg:px-8 lg:pb-10 lg:pt-8">
          {children}
        </main>
      </div>

      {/* Bottom bar mobile */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white lg:hidden">
        <div className="grid grid-cols-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={cx(
                  'flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition',
                  active ? 'text-indigo-600' : 'text-slate-400'
                )}
              >
                <Icon size={20} />
                {item.shortLabel}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}