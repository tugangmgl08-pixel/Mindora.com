import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Link2 } from 'lucide-react';
import type { EditorialArticle } from '../data/articlesData';
import type { PsychologyTest } from '../data/testsData';
import { EditorialImage } from './EditorialImage';

interface ArticleReaderProps {
  article: EditorialArticle;
  relatedTest?: PsychologyTest;
  onBack: () => void;
  onStartTest: (testId: string) => void;
}

export function ArticleReader({
  article,
  relatedTest,
  onBack,
  onStartTest,
}: ArticleReaderProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [article.id]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <article className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-neutral-600 transition-colors hover:text-neutral-900"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Нийтлэлүүд рүү буцах</span>
        </button>

        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3.5 py-1.5 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 whitespace-nowrap"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-[#1B4332]" />
              <span className="text-[#1B4332]">Холбоос хуулагдлаа</span>
            </>
          ) : (
            <>
              <Link2 className="h-4 w-4" />
              <span>Хуваалцах</span>
            </>
          )}
        </button>
      </div>

      {/* Unboxed Metadata */}
      <div className="flex flex-wrap items-center gap-2 text-sm text-neutral-500">
        <span>{article.category}</span>
        <span aria-hidden="true">·</span>
        <span>{article.publishedDate}</span>
        <span aria-hidden="true">·</span>
        <span>{article.readTimeMinutes} минут уншина</span>
      </div>

      <h1 className="mt-3 font-serif text-3xl font-semibold leading-tight text-neutral-900 sm:text-5xl">
        {article.title}
      </h1>

      <p className="mt-4 text-lg leading-relaxed text-neutral-600">{article.subtitle}</p>

      <div className="mt-5 border-b border-neutral-200 pb-6 text-sm text-neutral-500">
        Бичсэн: <span className="font-medium text-neutral-800">{article.author}</span>
      </div>

      {article.imagePath && (
        <div className="my-8">
          <EditorialImage
            src={article.imagePath}
            alt={article.title}
            caption={article.imageCaption}
          />
        </div>
      )}

      {/* Body Prose */}
      <div className="mt-8 space-y-6 text-base leading-[1.8] text-neutral-800 sm:text-[17px]">
        {article.paragraphs.map((paragraph, idx) => (
          <p
            key={idx}
            className={
              idx === 0
                ? 'first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-serif first-letter:text-5xl first-letter:font-semibold first-letter:leading-none first-letter:text-neutral-900'
                : ''
            }
          >
            {paragraph}
          </p>
        ))}
      </div>

      {/* Editorial Pull Quote (No thick left accent border; clean top/bottom hairlines) */}
      <blockquote className="my-10 border-y border-neutral-200 py-7 font-serif text-2xl italic leading-relaxed text-neutral-800 sm:text-[26px]">
        “{article.pullQuote}”
      </blockquote>

      {/* Key Takeaways */}
      <div className="rounded-xl border border-neutral-200 bg-white p-6 sm:p-8">
        <h2 className="text-base font-semibold text-neutral-900">Гол санаанууд</h2>
        <ul className="mt-4 space-y-3">
          {article.takeaways.map((point, idx) => (
            <li key={idx} className="flex items-start gap-3 text-base leading-relaxed text-neutral-700">
              <span className="shrink-0 font-serif text-lg font-semibold tabular-nums text-[#1B4332]">
                0{idx + 1}.
              </span>
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Related Test Invitation */}
      {relatedTest && (
        <div className="mt-10 flex flex-col items-start justify-between gap-5 rounded-xl border border-neutral-200 bg-[#F4F6F4] p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <p className="text-sm font-medium text-[#1B4332]">Холбоотой сорил</p>
            <h3 className="mt-1 font-serif text-2xl font-semibold text-neutral-900">
              {relatedTest.title}
            </h3>
            <p className="mt-1 text-sm text-neutral-600">
              {relatedTest.questionCount} асуулт · {relatedTest.durationMinutes} минут
            </p>
          </div>

          <button
            type="button"
            onClick={() => onStartTest(relatedTest.id)}
            className="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-lg bg-[#1B4332] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#143326] whitespace-nowrap"
          >
            <span>Сорил өгөх</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </article>
  );
}
