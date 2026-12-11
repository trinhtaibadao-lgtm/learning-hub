import { useState } from 'react';
import { CheckCircle2, GraduationCap, HelpCircle, RotateCcw, Trophy, XCircle } from 'lucide-react';
import { MonthlyProgram, Product } from '../../types';
import { EmptyState, cx } from '../ui';
import { generateQuiz, QuizQuestion } from '../../utils/quizGenerator';

interface Props {
  products: Product[];
  programs: MonthlyProgram[];
  onFinished: (score: { soCau: number; soCauDung: number }) => void;
}

type Phase = 'setup' | 'playing' | 'result';

export default function QuizTrainer({ products, programs, onFinished }: Props) {
  const [phase, setPhase] = useState<Phase>('setup');
  const [count, setCount] = useState(5);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [correctCount, setCorrectCount] = useState(0);

  const hasData = products.length > 0 || programs.length > 0;

  const start = (n: number) => {
    const qs = generateQuiz(products, programs, n);
    if (qs.length === 0) return;
    setQuestions(qs);
    setIndex(0);
    setSelected(null);
    setAnswers([]);
    setCorrectCount(0);
    setPhase('playing');
  };

  const answer = (i: number) => {
    if (selected !== null) return;
    setSelected(i);
    setAnswers((a) => [...a, i]);
    if (i === questions[index].correctIndex) setCorrectCount((c) => c + 1);
  };

  const next = () => {
    if (index + 1 >= questions.length) {
      onFinished({ soCau: questions.length, soCauDung: correctCount });
      setPhase('result');
      return;
    }
    setIndex((i) => i + 1);
    setSelected(null);
  };

  // ----- Không có dữ liệu -----
  if (!hasData) {
    return (
      <EmptyState
        icon={<HelpCircle size={32} />}
        title="Chưa có dữ liệu để học"
        description="Cần ít nhất 1 sản phẩm hoặc 1 chương trình để Quiz có thể sinh câu hỏi. Vào tab Quản lý dữ liệu để nhập."
      />
    );
  }

  // ----- Chọn số câu -----
  if (phase === 'setup') {
    const poolSize = products.length * 3 + programs.length * 3;
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          <GraduationCap size={24} />
        </div>
        <h3 className="mt-4 text-lg font-bold text-slate-800">Mini Quiz - Trắc nghiệm tự động</h3>
        <p className="mt-1 text-sm text-slate-500">
          Câu hỏi được sinh ngẫu nhiên từ dữ liệu sản phẩm & chương trình hiện có (khoảng{' '}
          {poolSize} câu có thể tạo). Chọn số câu để bắt đầu:
        </p>
        <div className="mt-5 flex gap-3">
          {[5, 10].map((n) => (
            <button
              key={n}
              onClick={() => start(n)}
              className={cx(
                'flex-1 rounded-xl border-2 px-4 py-3 text-sm font-semibold transition',
                count === n
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-300'
              )}
            >
              {n} câu
            </button>
          ))}
        </div>
        <button
          onClick={() => start(count)}
          className="mt-4 w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          Bắt đầu làm bài →
        </button>
      </div>
    );
  }

  const question = questions[index];

  // ----- Đang làm bài -----
  if (phase === 'playing') {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-slate-600">
            Câu {index + 1}/{questions.length}
          </span>
          <span className="text-slate-400">
            Đúng: {correctCount} | {question.category === 'product' ? 'Sản phẩm' : 'Chương trình'}
          </span>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h3 className="text-base font-semibold leading-relaxed text-slate-800 sm:text-lg">
            {question.question}
          </h3>

          <div className="mt-4 space-y-2.5">
            {question.options.map((opt, i) => {
              const isCorrect = i === question.correctIndex;
              const isSelected = i === selected;
              const answered = selected !== null;
              return (
                <button
                  key={i}
                  onClick={() => answer(i)}
                  disabled={answered}
                  className={cx(
                    'flex w-full items-start gap-2.5 rounded-xl border-2 px-4 py-3 text-left text-sm transition',
                    !answered && 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/50',
                    answered && isCorrect && 'border-emerald-500 bg-emerald-50 text-emerald-800',
                    answered && isSelected && !isCorrect && 'border-rose-500 bg-rose-50 text-rose-800',
                    answered && !isSelected && !isCorrect && 'border-slate-100 bg-slate-50 text-slate-400'
                  )}
                >
                  <span
                    className={cx(
                      'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold',
                      answered && isCorrect
                        ? 'bg-emerald-500 text-white'
                        : answered && isSelected
                          ? 'bg-rose-500 text-white'
                          : 'bg-slate-200 text-slate-600'
                    )}
                  >
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span className="leading-relaxed">{opt}</span>
                  {answered && isCorrect && <CheckCircle2 size={16} className="ml-auto mt-0.5 shrink-0 text-emerald-600" />}
                  {answered && isSelected && !isCorrect && (
                    <XCircle size={16} className="ml-auto mt-0.5 shrink-0 text-rose-600" />
                  )}
                </button>
              );
            })}
          </div>

          {selected !== null && (
            <div className="mt-4 rounded-xl bg-slate-50 p-3.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-indigo-500">
                Giải thích (trích từ dữ liệu gốc)
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">{question.explanation}</p>
            </div>
          )}
        </div>

        {selected !== null && (
          <button
            onClick={next}
            className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            {index + 1 >= questions.length ? 'Xem kết quả →' : 'Câu tiếp theo →'}
          </button>
        )}
      </div>
    );
  }

  // ----- Kết quả -----
  const total = questions.length;
  const pct = total ? Math.round((correctCount / total) * 100) : 0;
  const message =
    pct >= 80 ? 'Xuất sắc! Bạn đã nắm rất chắc kiến thức.' : pct >= 50 ? 'Khá ổn! Ôn thêm vài chỗ còn lúng túng nhé.' : 'Cần ôn lại nhiều hơn - thử lại Flashcard rồi làm tiếp nào.';

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100">
          <Trophy size={30} className="text-amber-500" />
        </div>
        <h3 className="mt-4 text-2xl font-bold text-slate-800">
          {correctCount}/{total} câu đúng ({pct}%)
        </h3>
        <p className="mt-1 text-sm text-slate-500">{message}</p>
        <button
          onClick={() => start(count)}
          className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          <RotateCcw size={15} /> Làm bài mới ({count} câu)
        </button>
      </div>

      {/* Xem lại đáp án */}
      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-slate-600">Đáp án chi tiết</h4>
        {questions.map((q, i) => {
          const userAnswer = answers[i];
          const isCorrect = userAnswer === q.correctIndex;
          return (
            <div
              key={q.id}
              className={cx(
                'rounded-2xl border bg-white p-4 shadow-sm',
                isCorrect ? 'border-emerald-200' : 'border-rose-200'
              )}
            >
              <div className="flex items-start gap-2">
                {isCorrect ? (
                  <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-500" />
                ) : (
                  <XCircle size={18} className="mt-0.5 shrink-0 text-rose-500" />
                )}
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-800">
                    Câu {i + 1}: {q.question}
                  </p>
                  {!isCorrect && userAnswer != null && (
                    <p className="mt-1 text-sm text-rose-600">
                      Bạn chọn: {q.options[userAnswer]}
                    </p>
                  )}
                  <p className="mt-1 text-sm text-emerald-700">Đáp án đúng: {q.options[q.correctIndex]}</p>
                  <p className="mt-1.5 rounded-lg bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-500">
                    {q.explanation}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}