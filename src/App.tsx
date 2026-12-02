import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { EditorialImage } from './components/EditorialImage';
import { TestRunner } from './components/TestRunner';
import { ArticleReader } from './components/ArticleReader';
import heroImage from './src/assets/images/hero_calm_editorial_1796029855666.jpg';
import {
  PSYCHOLOGY_TESTS,
  type SavedTestResult,
  type TestCategory,
} from './data/testsData';
import { EDITORIAL_ARTICLES } from './data/articlesData';

type ViewState =
  | { type: 'home' }
  | { type: 'test'; testId: string; showSavedResult?: boolean }
  | { type: 'article'; articleId: string };

const STORAGE_KEY = 'mindora_saved_results_v1';

const FILTER_OPTIONS: ('Бүгд' | TestCategory)[] = [
  'Бүгд',
  'Сэтгэл санаа',
  'Зан төлөв',
  'Амралт',
];

function parseHashToView(hash: string): ViewState {
  const clean = hash.replace(/^#\/?/, '');
  if (clean.startsWith('test/')) {
    const [, testId, mode] = clean.split('/');
    if (PSYCHOLOGY_TESTS.some((t) => t.id === testId)) {
      return { type: 'test', testId, showSavedResult: mode === 'result' };
    }
  }
  if (clean.startsWith('article/')) {
    const [, articleId] = clean.split('/');
    if (EDITORIAL_ARTICLES.some((a) => a.id === articleId)) {
      return { type: 'article', articleId };
    }
  }
  return { type: 'home' };
}

export default function App() {
  const [view, setView] = useState<ViewState>(() => parseHashToView(window.location.hash));
  const [activeFilter, setActiveFilter] = useState<'Бүгд' | TestCategory>('Бүгд');
  const [savedResults, setSavedResults] = useState<Record<string, SavedTestResult>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedResults));
    } catch {
      // Ignore storage quota errors silently
    }
  }, [savedResults]);

  useEffect(() => {
    const handleHashChange = () => {
      const next = parseHashToView(window.location.hash);
      setView(next);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    const baseUrl = window.location.origin + window.location.pathname;
    let pageTitle = 'MINDORA — Сэтгэл зүйн энгийн сорил ба зөвлөгөө';
    let pageDescription =
      'MINDORA-оор өөрийн стресс, нойр, сэтгэл санаа, зан төлөвөө хэдхэн минутад шалгаж, энгийн монгол тайлбар болон зөвлөгөө аваарай.';

    if (view.type === 'test') {
      const test = PSYCHOLOGY_TESTS.find((t) => t.id === view.testId);
      if (test) {
        pageTitle = `${test.title} — MINDORA`;
        pageDescription = test.shortDescription;
      }
    } else if (view.type === 'article') {
      const article = EDITORIAL_ARTICLES.find((a) => a.id === view.articleId);
      if (article) {
        pageTitle = `${article.title} — MINDORA`;
        pageDescription = article.subtitle;
      }
    }

    document.title = pageTitle;

    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) descMeta.setAttribute('content', pageDescription);

    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', pageTitle);

    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', pageDescription);

    const ogUrl = document.querySelector('meta[property="og:url"]') || (() => {
      const el = document.createElement('meta');
      el.setAttribute('property', 'og:url');
      document.head.appendChild(el);
      return el;
    })();
    ogUrl.setAttribute('content', baseUrl);

    const canonical = document.querySelector('link[rel="canonical"]') || (() => {
      const el = document.createElement('link');
      el.setAttribute('rel', 'canonical');
      document.head.appendChild(el);
      return el;
    })();
    canonical.setAttribute('href', baseUrl);
  }, [view]);

  const handleNavigateSection = (sectionId: string) => {
    if (view.type !== 'home') {
      window.history.pushState(null, '', sectionId === 'home' ? '#/' : `#${sectionId}`);
      setView({ type: 'home' });
      window.setTimeout(() => {
        if (sectionId === 'home') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
        }
      }, 60);
      return;
    }

    if (sectionId === 'home') {
      window.history.replaceState(null, '', '#/');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.history.replaceState(null, '', `#${sectionId}`);
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleStartTest = (testId: string, showSavedResult = false) => {
    window.location.hash = showSavedResult ? `#/test/${testId}/result` : `#/test/${testId}`;
    setView({ type: 'test', testId, showSavedResult });
  };

  const handleSaveResult = (result: SavedTestResult) => {
    setSavedResults((prev) => ({
      ...prev,
      [result.testId]: result,
    }));
  };

  const handleOpenArticle = (articleId: string) => {
    window.location.hash = `#/article/${articleId}`;
    setView({ type: 'article', articleId });
  };

  const filteredTests =
    activeFilter === 'Бүгд'
      ? PSYCHOLOGY_TESTS
      : PSYCHOLOGY_TESTS.filter((t) => t.category === activeFilter);

  const leadArticle = EDITORIAL_ARTICLES[0];
  const secondaryArticles = EDITORIAL_ARTICLES.slice(1);

  return (
    <div className="flex min-h-screen flex-col bg-[#FCFCFA] text-neutral-900">
      <Header
        onNavigateSection={handleNavigateSection}
        onStartQuickTest={() => handleStartTest(PSYCHOLOGY_TESTS[0].id)}
        isSubView={view.type !== 'home'}
      />

      <main className="flex-1">
        {view.type === 'test' && (() => {
          const test = PSYCHOLOGY_TESTS.find((t) => t.id === view.testId);
          if (!test) return null;
          return (
            <TestRunner
              key={`${test.id}-${view.showSavedResult ? 'saved' : 'fresh'}`}
              test={test}
              savedResult={savedResults[test.id]}
              initialShowSavedResult={view.showSavedResult}
              onSaveResult={handleSaveResult}
              onExit={() => handleNavigateSection('home')}
              onBrowseOtherTests={() => handleNavigateSection('tests')}
            />
          );
        })()}

        {view.type === 'article' && (() => {
          const article = EDITORIAL_ARTICLES.find((a) => a.id === view.articleId);
          if (!article) return null;
          const relatedTest = PSYCHOLOGY_TESTS.find((t) => t.id === article.relatedTestId);
          return (
            <ArticleReader
              article={article}
              relatedTest={relatedTest}
              onBack={() => handleNavigateSection('articles')}
              onStartTest={(testId) => handleStartTest(testId)}
            />
          );
        })()}

        {view.type === 'home' && (
          <>
            {/* HERO SECTION */}
            <section id="home" className="mx-auto max-w-6xl px-4 pb-12 pt-10 sm:px-6 sm:pt-16 lg:px-8 lg:pb-16">
              <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
                <div className="flex flex-col justify-center lg:col-span-6">
                  <p className="text-sm font-medium text-[#1B4332]">
                    Сэтгэл зүйн энгийн сорил ба унших орон зай
                  </p>
                  <h1 className="mt-3 font-serif text-4xl font-semibold leading-[1.12] tracking-tight text-neutral-900 sm:text-5xl lg:text-[54px]">
                    Өөрийгөө тайван, ойлгомжтойгоор таньж мэдээрэй.
                  </h1>
                  <p className="mt-5 max-w-xl text-base leading-relaxed text-neutral-600 sm:text-lg">
                    MINDORA нь өдөр тутмын стресс, нойр, сэтгэл санаа болон зан төлөвөө хэдхэн минутад шалгаж, энгийн монгол хэлээр ойлгомжтой тайлбар авах орон зай юм.
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => handleStartTest(PSYCHOLOGY_TESTS[0].id)}
                      className="inline-flex min-h-[50px] items-center gap-2 rounded-lg bg-[#1B4332] px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-[#143326] whitespace-nowrap shrink-0"
                    >
                      <span>Сорил эхлүүлэх</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleNavigateSection('articles')}
                      className="inline-flex min-h-[50px] items-center rounded-lg border border-neutral-300 bg-white px-5 py-3 text-base font-medium text-neutral-800 transition-colors hover:bg-neutral-50 whitespace-nowrap shrink-0"
                    >
                      Нийтлэл унших
                    </button>
                  </div>

                  <p className="mt-5 text-sm text-neutral-500">
                    Бүртгэл шаардахгүй · 3–4 минут · Хариулт зөвхөн таны төхөөрөмжид үлдэнэ
                  </p>
                </div>

                <div className="flex flex-col lg:col-span-6">
                  <div className="flex h-full flex-col">
                    <div className="relative flex-1 overflow-hidden rounded-xl border border-neutral-200/80 bg-[#F1F1EE] min-h-[280px] sm:min-h-[360px]">
                      <img
                        src={heroImage}
                        alt="Өглөөний намуухан гэрэлтэй өрөө ба вааран дахь ургамал"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <p className="mt-2.5 font-serif text-sm italic text-neutral-500">
                      Зураг 1 — Тайван орчин, цэгцтэй бодлын эхлэл
                    </p>
                  </div>
                </div>
              </div>

              {/* WHAT YOU CAN DO STRIP */}
              <div className="mt-14 grid grid-cols-1 gap-6 border-t border-neutral-200 pt-10 md:grid-cols-3 md:gap-8">
                <div>
                  <span className="font-serif text-xl font-semibold text-[#1B4332]">01.</span>
                  <h2 className="mt-1.5 text-lg font-semibold text-neutral-900">
                    Нэг асуултаар тайван хариулах
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">
                    Том товчлууруудтай, ойлгоход амар богино сорилыг яаралгүй бөглөөрэй.
                  </p>
                </div>

                <div>
                  <span className="font-serif text-xl font-semibold text-[#1B4332]">02.</span>
                  <h2 className="mt-1.5 text-lg font-semibold text-neutral-900">
                    Ойлгомжтой үр дүн авах
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">
                    Хүнд шинжлэх ухааны үггүйгээр өөрийнхөө одоогийн байдлыг харж, зөвлөмж авна.
                  </p>
                </div>

                <div>
                  <span className="font-serif text-xl font-semibold text-[#1B4332]">03.</span>
                  <h2 className="mt-1.5 text-lg font-semibold text-neutral-900">
                    Богино нийтлэл унших
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">
                    Нойр, ядрал, харилцааны талаарх амьдралд ойр зөвлөгөөнүүдийг уншаарай.
                  </p>
                </div>
              </div>
            </section>

            {/* PSYCHOLOGY TESTS SECTION */}
            <section
              id="tests"
              className="border-t border-neutral-200 bg-white py-14 sm:py-20"
            >
              <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                  <div className="max-w-xl">
                    <p className="text-sm font-medium text-[#1B4332]">Сэтгэл зүйн сорилууд</p>
                    <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-neutral-900 sm:text-4xl">
                      Өөртөө тохирох сорилыг сонгоод эхлүүлээрэй
                    </h2>
                  </div>

                  {/* Interactive Filter Tabs */}
                  <div
                    className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-neutral-100 p-1"
                    role="tablist"
                    aria-label="Сорилын төрөл шүүх"
                  >
                    {FILTER_OPTIONS.map((category) => {
                      const active = activeFilter === category;
                      return (
                        <button
                          key={category}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setActiveFilter(category)}
                          className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-white text-neutral-900 shadow-sm'
                              : 'text-neutral-600 hover:text-neutral-900'
                          }`}
                        >
                          {category}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Tests Grid */}
                <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
                  {filteredTests.map((test) => {
                    const saved = savedResults[test.id];
                    return (
                      <div
                        key={test.id}
                        className="flex flex-col justify-between rounded-xl border border-neutral-200 bg-[#FCFCFA] p-6 sm:p-8"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-neutral-500">
                            <span>{test.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{test.questionCount} асуулт</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{test.durationMinutes} минут</span>
                          </div>

                          <h3 className="mt-3 font-serif text-2xl font-semibold text-neutral-900">
                            {test.title}
                          </h3>

                          <p className="mt-2.5 text-base leading-relaxed text-neutral-600">
                            {test.shortDescription}
                          </p>
                        </div>

                        <div className="mt-6 border-t border-neutral-200/80 pt-5">
                          {saved ? (
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                              <p className="text-sm text-neutral-600">
                                Сүүлийн үр дүн:{' '}
                                <span className="font-semibold text-neutral-900">
                                  {saved.resultTitle}
                                </span>
                              </p>
                              <div className="flex items-center gap-2.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => handleStartTest(test.id, true)}
                                  className="min-h-[42px] rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-800 transition-colors hover:bg-neutral-50 whitespace-nowrap"
                                >
                                  Үр дүн харах
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleStartTest(test.id, false)}
                                  className="min-h-[42px] rounded-lg bg-[#1B4332] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#143326] whitespace-nowrap"
                                >
                                  Дахин өгөх
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleStartTest(test.id, false)}
                              className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#1B4332] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#143326] whitespace-nowrap"
                            >
                              <span>Сорил өгөх</span>
                              <ArrowRight className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* EDITORIAL ARTICLES SECTION */}
            <section
              id="articles"
              className="border-t border-neutral-200 bg-[#FCFCFA] py-14 sm:py-20"
            >
              <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                <div className="max-w-xl">
                  <p className="text-sm font-medium text-[#1B4332]">Нийтлэлүүд</p>
                  <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-neutral-900 sm:text-4xl">
                    Өдөр тутмын амьдралд хэрэгтэй энгийн ойлголтууд
                  </h2>
                </div>

                {/* Tier 1: Lead Story */}
                <div className="mt-10 grid grid-cols-1 items-stretch gap-8 border-b border-neutral-200 pb-12 lg:grid-cols-12 lg:gap-10">
                  <div className="lg:col-span-6">
                    <EditorialImage
                      src={leadArticle.imagePath}
                      alt={leadArticle.title}
                      caption={leadArticle.imageCaption}
                    />
                  </div>

                  <div className="flex flex-col justify-center lg:col-span-6">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-neutral-500">
                      <span>Онцлох нийтлэл</span>
                      <span aria-hidden="true">·</span>
                      <span>{leadArticle.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{leadArticle.readTimeMinutes} минут уншина</span>
                    </div>

                    <h3 className="mt-3 font-serif text-3xl font-semibold leading-snug text-neutral-900 sm:text-4xl">
                      {leadArticle.title}
                    </h3>

                    <p className="mt-4 text-base leading-relaxed text-neutral-600 sm:text-lg">
                      {leadArticle.subtitle}
                    </p>

                    <div className="mt-6">
                      <button
                        type="button"
                        onClick={() => handleOpenArticle(leadArticle.id)}
                        className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-neutral-300 bg-white px-5 py-2.5 text-sm font-semibold text-neutral-900 transition-colors hover:bg-neutral-50 whitespace-nowrap"
                      >
                        <span>Нийтлэл унших</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Tier 2: Secondary Articles */}
                <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
                  {secondaryArticles.map((article) => (
                    <article
                      key={article.id}
                      className="flex flex-col justify-between border-b border-neutral-200 pb-6 md:border-b-0 md:pb-0"
                    >
                      <div>
                        {article.imagePath ? (
                          <div className="mb-4">
                            <EditorialImage src={article.imagePath} alt={article.title} />
                          </div>
                        ) : (
                          <div className="mb-4 flex aspect-[4/3] flex-col justify-between rounded-lg border border-neutral-200 bg-[#F3F4F1] p-6">
                            <span className="text-xs font-medium text-[#1B4332]">
                              Богино зөвлөмж
                            </span>
                            <p className="font-serif text-xl italic leading-snug text-neutral-800">
                              “{article.pullQuote}”
                            </p>
                          </div>
                        )}

                        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-neutral-500">
                          <span>{article.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{article.readTimeMinutes} минут уншина</span>
                        </div>

                        <h3 className="mt-2 font-serif text-2xl font-semibold leading-snug text-neutral-900">
                          {article.title}
                        </h3>

                        <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                          {article.subtitle}
                        </p>
                      </div>

                      <div className="mt-5">
                        <button
                          type="button"
                          onClick={() => handleOpenArticle(article.id)}
                          className="inline-flex min-h-[42px] items-center gap-1.5 text-sm font-semibold text-[#1B4332] hover:underline hover:underline-offset-4"
                        >
                          <span>Унших</span>
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </section>

            {/* ABOUT & TRUST SECTION */}
            <section
              id="about"
              className="border-t border-neutral-200 bg-white py-14 sm:py-20"
            >
              <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
                  <div className="lg:col-span-5">
                    <p className="text-sm font-medium text-[#1B4332]">MINDORA-гийн тухай</p>
                    <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-neutral-900 sm:text-4xl">
                      Сэтгэл зүйг хүн бүрт ойр, айдасгүй, энгийн болгох зорилготой
                    </h2>
                    <p className="mt-4 text-base leading-relaxed text-neutral-600">
                      Өөрийгөө ойлгохын тулд заавал хүнд сурах бичиг унших шаардлагагүй. Бид шинжлэх ухаанд суурилсан ойлголтуудыг өдөр тутмын энгийн монгол үг хэллэгээр хүргэдэг.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-7">
                    <div className="border-t border-neutral-200 pt-5">
                      <h3 className="text-base font-semibold text-neutral-900">
                        Таны нууцлал бүрэн хамгаалагдсан
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                        Нэвтрэх нэр, имэйл эсвэл хувийн мэдээлэл авахгүй. Таны бөглөсөн сорилын хариу зөвхөн таны өөрийн хөтөч дээр хадгалагдана.
                      </p>
                    </div>

                    <div className="border-t border-neutral-200 pt-5">
                      <h3 className="text-base font-semibold text-neutral-900">
                        Яарах шаардлагагүй
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                        Асуулт бүр тусдаа харагдах бөгөөд та хүссэн үедээ өмнөх асуулт руу буцаж хариултаа өөрчилж болно.
                      </p>
                    </div>

                    <div className="border-t border-neutral-200 pt-5">
                      <h3 className="text-base font-semibold text-neutral-900">
                        Ойлгомжтой тайлбар ба алхмууд
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                        Зөвхөн оноо харуулаад орхих биш, тэр үр дүн таны амьдралд юу гэсэн үг болохыг болон өнөөдөр хийж болох жижиг алхмуудыг санал болгоно.
                      </p>
                    </div>

                    <div className="border-t border-neutral-200 pt-5">
                      <h3 className="text-base font-semibold text-neutral-900">
                        Эмнэлгийн онош биш
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                        Хэрэв танд удаан хугацааны хүнд сэтгэл гутрал, нойргүйдэл байгаа бол мэргэжлийн сэтгэл зүйч эсвэл эмчид заавал хандаарай.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      <Footer onNavigateSection={handleNavigateSection} />
    </div>
  );
}
