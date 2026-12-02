import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  onNavigateSection: (sectionId: string) => void;
  onStartQuickTest: () => void;
  isSubView: boolean;
}

export function Header({
  onNavigateSection,
  onStartQuickTest,
  isSubView,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { id: 'home', label: 'Эхлэл' },
    { id: 'tests', label: 'Сорилууд' },
    { id: 'articles', label: 'Нийтлэлүүд' },
    { id: 'about', label: 'Тухай' },
  ];

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    onNavigateSection(id);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-[#FCFCFA]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('home')}
          className="whitespace-nowrap shrink-0 font-serif text-2xl font-semibold tracking-tight text-neutral-900 transition-opacity hover:opacity-75"
        >
          MINDORA
        </button>

        {/* Zone 2: 4 Concise Single-Line Navigation Links */}
        <nav
          aria-label="Үндсэн цэс"
          className="hidden md:flex items-center gap-7 text-[15px] font-medium text-neutral-600"
        >
          {navLinks.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleLinkClick(item.id)}
              className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-neutral-900 hover:underline hover:underline-offset-4 ${
                isSubView ? 'text-neutral-600' : ''
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: 1 Primary CTA + Mobile Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onStartQuickTest();
            }}
            className="whitespace-nowrap shrink-0 rounded-lg bg-[#1B4332] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#143326] min-h-[42px]"
          >
            Сорил өгөх
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-neutral-200 text-neutral-800 transition-colors hover:bg-neutral-100 md:hidden"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Цэс хаах' : 'Цэс нээх'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Гар утасны цэс"
          className="border-t border-neutral-200 bg-[#FCFCFA] px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {navLinks.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLinkClick(item.id)}
                className="flex min-h-[48px] w-full items-center rounded-lg px-3 text-left text-base font-medium text-neutral-800 transition-colors hover:bg-neutral-100"
              >
                {item.label}
              </button>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
