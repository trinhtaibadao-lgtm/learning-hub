import { useState } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import KnowledgeHub from './components/knowledge/KnowledgeHub';
import Practice from './components/practice/Practice';
import AdminPanel from './components/admin/AdminPanel';
import { ToastProvider, useToast } from './components/ui';
import { AppTab, LearningProgress, MonthlyProgram, Product } from './types';
import * as storage from './data/storageService';
import { BackupFile } from './data/storageService';
import { ImportMode } from './utils/importService';

function AppInner() {
  const toast = useToast();
  const [tab, setTab] = useState<AppTab>('dashboard');

  // ===== State gốc: nạp từ localStorage (lần đầu sẽ tự seed dữ liệu mẫu) =====
  const [products, setProductsState] = useState<Product[]>(() => storage.getProducts());
  const [programs, setProgramsState] = useState<MonthlyProgram[]>(() => storage.getPrograms());
  const [progress, setProgressState] = useState<LearningProgress>(() => storage.getProgress());

  // ===== Các hàm cập nhật: set state + ghi localStorage cùng lúc =====
  const setProducts = (list: Product[]) => {
    setProductsState(list);
    storage.saveProducts(list);
  };

  const setPrograms = (list: MonthlyProgram[]) => {
    setProgramsState(list);
    storage.savePrograms(list);
  };

  const setProgress = (p: LearningProgress) => {
    setProgressState(p);
    storage.saveProgress(p);
  };

  // ===== Học tập =====
  const toggleProductLearned = (id: string) =>
    setProgress(storage.toggleProductLearned(progress, id));

  const toggleProgramLearned = (id: string) =>
    setProgress(storage.toggleProgramLearned(progress, id));

  const handleQuizFinished = (score: { soCau: number; soCauDung: number }) => {
    setProgress(storage.addQuizScore(progress, score));
    toast(`Đã lưu kết quả quiz: ${score.soCauDung}/${score.soCau} câu đúng`);
  };

  // ===== Import Excel/CSV =====
  const handleImport = (
    rows: { products: Product[]; programs: MonthlyProgram[] },
    mode: ImportMode
  ) => {
    if (mode === 'overwrite') {
      // Chỉ ghi đè phần dữ liệu có mặt trong file import
      if (rows.products.length > 0) setProducts(rows.products);
      if (rows.programs.length > 0) setPrograms(rows.programs);
      toast(
        `Đã ghi đè: ${rows.products.length} sản phẩm, ${rows.programs.length} chương trình`
      );
    } else {
      setProducts([...products, ...rows.products]);
      setPrograms([...programs, ...rows.programs]);
      toast(`Đã nhập thêm: ${rows.products.length} sản phẩm, ${rows.programs.length} chương trình`);
    }
  };

  // ===== Backup / Restore =====
  const handleRestoreBackup = (backup: BackupFile) => {
    setProducts(backup.products);
    setPrograms(backup.programs);
    setProgress(backup.progress);
  };

  const handleClearAll = () => {
    storage.clearAllData();
    setProducts([]);
    setPrograms([]);
    setProgress({ daHocSanPham: [], daHocChuongTrinh: [], diemQuiz: [] });
    toast('Đã xóa toàn bộ dữ liệu', 'success');
  };

  const handleRestoreSeed = () => {
    const seeded = storage.restoreSeedData();
    setProducts(seeded.products);
    setPrograms(seeded.programs);
    toast('Đã khôi phục dữ liệu mẫu (5 SP + 3 chương trình)');
  };

  return (
    <Layout tab={tab} onTabChange={setTab}>
      {tab === 'dashboard' && (
        <Dashboard
          products={products}
          programs={programs}
          progress={progress}
          onNavigate={setTab}
        />
      )}
      {tab === 'knowledge' && (
        <KnowledgeHub
          products={products}
          programs={programs}
          progress={progress}
          onToggleProduct={toggleProductLearned}
          onToggleProgram={toggleProgramLearned}
        />
      )}
      {tab === 'practice' && (
        <Practice
          products={products}
          programs={programs}
          onQuizFinished={handleQuizFinished}
        />
      )}
      {tab === 'admin' && (
        <AdminPanel
          products={products}
          programs={programs}
          progress={progress}
          onProductsChange={setProducts}
          onProgramsChange={setPrograms}
          onImport={handleImport}
          onRestoreBackup={handleRestoreBackup}
          onClearAll={handleClearAll}
          onRestoreSeed={handleRestoreSeed}
        />
      )}
    </Layout>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AppInner />
    </ToastProvider>
  );
}