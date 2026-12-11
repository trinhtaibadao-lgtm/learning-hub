import { useState } from 'react';
import { GraduationCap, Layers } from 'lucide-react';
import { MonthlyProgram, Product } from '../../types';
import { cx } from '../ui';
import FlashcardTrainer from './FlashcardTrainer';
import QuizTrainer from './QuizTrainer';

interface Props {
  products: Product[];
  programs: MonthlyProgram[];
  onQuizFinished: (score: { soCau: number; soCauDung: number }) => void;
}

type Mode = 'flashcards' | 'quiz';

export default function Practice({ products, programs, onQuizFinished }: Props) {
  const [mode, setMode] = useState<Mode>('flashcards');

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-800 sm:text-2xl">Luyện tập</h2>
        <p className="mt-1 text-sm text-slate-500">
          Flashcard lật 3D để ghi nhớ và Mini Quiz tự động sinh câu hỏi từ dữ liệu của bạn
        </p>
      </div>

      <div className="inline-flex rounded-xl bg-slate-200/70 p-1">
        {(
          [
            { id: 'flashcards', label: 'Flashcard', icon: Layers },
            { id: 'quiz', label: 'Mini Quiz', icon: GraduationCap },
          ] as { id: Mode; label: string; icon: typeof Layers }[]
        ).map((m) => {
          const Icon = m.icon;
          return (
            <button
              key={m.id}
              onClick={() => setMode(m.id)}
              className={cx(
                'inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-sm font-medium transition',
                mode === m.id ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              )}
            >
              <Icon size={15} /> {m.label}
            </button>
          );
        })}
      </div>

      {mode === 'flashcards' ? (
        <FlashcardTrainer products={products} programs={programs} />
      ) : (
        <QuizTrainer products={products} programs={programs} onFinished={onQuizFinished} />
      )}
    </div>
  );
}