import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Link2, RotateCcw } from 'lucide-react';
import type { PsychologyTest, SavedTestResult } from '../data/testsData';

interface TestRunnerProps {
  test: PsychologyTest;
  savedResult?: SavedTestResult;
  initialShowSavedResult?: boolean;
  onSaveResult: (result: SavedTestResult) => void;
  onExit: () => void;
  onBrowseOtherTests: () => void;
}

export function TestRunner({
  test,
  savedResult,
  initialShowSavedResult = false,
  onSaveResult,
  onExit,
  onBrowseOtherTests,
}: TestRunnerProps) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [completedResult, setCompletedResult] = useState<SavedTestResult | null>(
    initialShowSavedResult && savedResult ? savedResult : null
  );
  const [copiedLink, setCopiedLink] = useState(false);
  const advanceTimerRef = useRef<number | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentIndex, completedResult]);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) {
        window.clearTimeout(advanceTimerRef.current);
      }
    };
  }, []);

  const currentQuestion = test.questions[currentIndex];
  const totalQuestions = test.questions.length;
  const selectedOptionIndex = answers[currentQuestion?.id];

  const computeAndSaveResult = (finalAnswers: Record<string, number>) => {
    const dimTotals: Record<string, number> = {};
    test.dimensions.forEach((d) => {
      dimTotals[d.key] = 0;
    });

    let totalScore = 0;
    test.questions.forEach((q) => {
      const optIdx = finalAnswers[q.id];
      if (optIdx !== undefined && q.options[optIdx]) {
        const scores = q.options[optIdx].scores;
        Object.entries(scores).forEach(([key, val]) => {
          dimTotals[key] = (dimTotals[key] || 0) + val;
          totalScore += val;
        });
      }
    });

    const maxTotal = test.dimensions.reduce((sum, d) => sum + d.maxScore, 0);
    const tier = test.evaluateResult(dimTotals, totalScore, maxTotal);

    const dimensionScores = test.dimensions.map((d) => {
      const raw = dimTotals[d.key] || 0;
      const pct = Math.min(100, Math.max(12, Math.round((raw / d.maxScore) * 100)));
      return {
        key: d.key,
        label: d.label,
        percent: pct,
      };
    });

    const resultPayload: SavedTestResult = {
      testId: test.id,
      completedAt: new Date().toISOString(),
      resultTitle: tier.title,
      resultSummary: tier.summary,
      meaning: tier.meaning,
      steps: tier.steps,
      dimensionScores,
    };

    setCompletedResult(resultPayload);
    onSaveResult(resultPayload);
  };

  const handleSelectOption = (optionIndex: number) => {
    if (advanceTimerRef.current) {
      window.clearTimeout(advanceTimerRef.current);
    }

    const updatedAnswers = {
      ...answers,
      [currentQuestion.id]: optionIndex,
    };
    setAnswers(updatedAnswers);

    advanceTimerRef.current = window.setTimeout(() => {
      if (currentIndex < totalQuestions - 1) {
        setCurrentIndex((prev) => prev + 1);
      } else {
        computeAndSaveResult(updatedAnswers);
      }
    }, 220);
  };

  const handlePrevious = () => {
    if (advanceTimerRef.current) {
      window.clearTimeout(advanceTimerRef.current);
    }
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleNext = () => {
    if (selectedOptionIndex === undefined) return;
    if (advanceTimerRef.current) {
      window.clearTimeout(advanceTimerRef.current);
    }
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      computeAndSaveResult(answers);
    }
  };

  const handleRetake = () => {
    setAnswers({});
    setCurrentIndex(0);
    setCompletedResult(null);
  };

  const handleCopyTestLink = async () => {
    try {
      const shareUrl = `${window.location.origin}${window.location.pathname}#/test/${test.id}`;
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  // RESULT VIEW
  if (completedResult) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="mb-8 flex items-center justify-between gap-4 border-b border-neutral-200 pb-5">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-neutral-600 transition-colors hover:text-neutral-900"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Нүүр хуудас руу буцах</span>
          </button>
          <span className="text-sm text-neutral-500">{test.title}</span>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-white p-6 sm:p-10">
          <p className="text-sm font-medium text-[#1B4332]">Таны сорилын үр дүн</p>
          <h1 className="mt-2 font-serif text-3xl font-semibold leading-tight text-neutral-900 sm:text-4xl">
            {completedResult.resultTitle}
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-neutral-700">
            {completedResult.resultSummary}
          </p>

          {/* Dimension Breakdown */}
          <div className="mt-8 border-t border-neutral-200 pt-7">
            <h2 className="text-base font-semibold text-neutral-900">
              Үндсэн үзүүлэлтүүдийн зураглал
            </h2>
            <div className="mt-5 space-y-5">
              {completedResult.dimensionScores.map((dim) => (
                <div key={dim.key}>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="font-medium text-neutral-800">{dim.label}</span>
                    <span className="font-semibold tabular-nums text-neutral-700">
                      {dim.percent}%
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-neutral-100">
                    <div
                      className="h-full rounded-full bg-[#1B4332] transition-all duration-300"
                      style={{ width: `${dim.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Plain Mongolian Explanation */}
          <div className="mt-8 border-t border-neutral-200 pt-7">
            <h2 className="text-base font-semibold text-neutral-900">
              Энэ нь юу гэсэн үг вэ?
            </h2>
            <p className="mt-3 text-base leading-relaxed text-neutral-700">
              {completedResult.meaning}
            </p>
          </div>

          {/* 3 Simple Steps */}
          <div className="mt-8 border-t border-neutral-200 pt-7">
            <h2 className="text-base font-semibold text-neutral-900">
              Өнөөдөр туршиж болох 3 энгийн алхам
            </h2>
            <ol className="mt-4 space-y-4">
              {completedResult.steps.map((step, idx) => (
                <li key={idx} className="flex items-start gap-3.5 text-base leading-relaxed text-neutral-700">
                  <span className="mt-0.5 shrink-0 font-serif text-lg font-semibold tabular-nums text-[#1B4332]">
                    0{idx + 1}.
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Gentle Reminder */}
          <p className="mt-8 border-t border-neutral-200 pt-5 text-sm leading-relaxed text-neutral-500">
            Тайлбар: Энэхүү сорил нь таны өдөр тутмын өөрийгөө таних, эргэцүүлэхэд туслах зорилготой бөгөөд эмнэлгийн онош биш юм. Таны хариултууд зөвхөн таны төхөөрөмж дээр хадгалагдана.
          </p>

          {/* Clear Action Buttons */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleRetake}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-neutral-300 bg-white px-5 py-2.5 text-sm font-semibold text-neutral-800 transition-colors hover:bg-neutral-50 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Дахин өгөх</span>
            </button>
            <button
              type="button"
              onClick={handleCopyTestLink}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-neutral-300 bg-white px-5 py-2.5 text-sm font-semibold text-neutral-800 transition-colors hover:bg-neutral-50 whitespace-nowrap shrink-0"
            >
              {copiedLink ? (
                <>
                  <Check className="h-4 w-4 text-[#1B4332]" />
                  <span className="text-[#1B4332]">Сорилын холбоос хуулагдлаа</span>
                </>
              ) : (
                <>
                  <Link2 className="h-4 w-4" />
                  <span>Сорил хуваалцах</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onBrowseOtherTests}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-[#1B4332] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#143326] whitespace-nowrap shrink-0"
            >
              <span>Бусад сорилууд үзэх</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>
    );
  }

  // QUESTION RUNNER VIEW (1 question at a time)
  const progressPercent = Math.round(((currentIndex + 1) / totalQuestions) * 100);

  return (
    <section className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-14">
      {/* Top Controls & Progress */}
      <div className="mb-6 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-neutral-600 transition-colors hover:text-neutral-900"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Гарах</span>
        </button>

        <span className="text-sm font-semibold tabular-nums text-neutral-700">
          {currentIndex + 1} / {totalQuestions} асуулт
        </span>
      </div>

      {/* Crisp Progress Bar */}
      <div
        className="mb-8 h-1.5 w-full overflow-hidden rounded-full bg-neutral-200"
        role="progressbar"
        aria-valuenow={currentIndex + 1}
        aria-valuemin={1}
        aria-valuemax={totalQuestions}
        aria-label={`Асуултын явц: ${currentIndex + 1} / ${totalQuestions}`}
      >
        <div
          className="h-full rounded-full bg-[#1B4332] transition-all duration-200"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Question Card */}
      <div className="rounded-xl border border-neutral-200 bg-white p-6 sm:p-10">
        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-medium text-neutral-500">
          <span>{test.title}</span>
          <span aria-hidden="true">·</span>
          <span>{test.category}</span>
        </div>

        {currentIndex === 0 && (
          <p className="mb-5 text-sm leading-relaxed text-neutral-600">
            {test.introNote}
          </p>
        )}

        <h1 className="font-serif text-2xl font-semibold leading-snug text-neutral-900 sm:text-3xl">
          {currentQuestion.text}
        </h1>

        {/* Large Easy-to-Tap Options */}
        <div className="mt-7 space-y-3" role="radiogroup" aria-label={currentQuestion.text}>
          {currentQuestion.options.map((option, idx) => {
            const isSelected = selectedOptionIndex === idx;
            return (
              <button
                key={idx}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => handleSelectOption(idx)}
                className={`flex min-h-[60px] w-full items-center justify-between gap-4 rounded-xl border px-5 py-4 text-left transition-all duration-150 ${
                  isSelected
                    ? 'border-[#1B4332] bg-[#1B4332]/[0.06] text-neutral-900'
                    : 'border-neutral-200 bg-white text-neutral-800 hover:border-neutral-400 hover:bg-neutral-50'
                }`}
              >
                <div>
                  <div className="text-base font-medium leading-snug text-neutral-900">
                    {option.label}
                  </div>
                  {option.helper && (
                    <div className="mt-1 text-sm text-neutral-500">{option.helper}</div>
                  )}
                </div>

                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                    isSelected
                      ? 'border-[#1B4332] bg-[#1B4332] text-white'
                      : 'border-neutral-300 bg-white'
                  }`}
                  aria-hidden="true"
                >
                  {isSelected && <Check className="h-3.5 w-3.5" />}
                </span>
              </button>
            );
          })}
        </div>

        {/* Navigation Between Questions */}
        <div className="mt-8 flex items-center justify-between gap-4 border-t border-neutral-200 pt-6">
          <button
            type="button"
            onClick={handlePrevious}
            disabled={currentIndex === 0}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-neutral-200 px-4 py-2.5 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Өмнөх асуулт</span>
          </button>

          {selectedOptionIndex !== undefined && (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-[#1B4332] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#143326]"
            >
              <span>
                {currentIndex === totalQuestions - 1 ? 'Үр дүн харах' : 'Дараагийн асуулт'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
