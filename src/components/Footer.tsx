interface FooterProps {
  onNavigateSection: (sectionId: string) => void;
}

export function Footer({ onNavigateSection }: FooterProps) {
  return (
    <footer className="border-t border-neutral-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          <div className="max-w-md">
            <span className="font-serif text-2xl font-semibold tracking-tight text-neutral-900">
              MINDORA
            </span>
            <p className="mt-3 text-sm leading-relaxed text-neutral-600">
              Өдөр тутмын сэтгэл санаа, амралт, зан төлөвөө энгийн бөгөөд тайвнаар ойлгоход туслах сэтгэл зүйн орон зай.
            </p>
          </div>

          <div className="flex flex-wrap gap-8 text-sm font-medium text-neutral-600">
            <button
              type="button"
              onClick={() => onNavigateSection('home')}
              className="hover:text-neutral-900"
            >
              Эхлэл
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('tests')}
              className="hover:text-neutral-900"
            >
              Сорилууд
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('articles')}
              className="hover:text-neutral-900"
            >
              Нийтлэлүүд
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('about')}
              className="hover:text-neutral-900"
            >
              Тухай
            </button>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-3 border-t border-neutral-200 pt-6 text-xs leading-relaxed text-neutral-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} MINDORA. Бүх эрх хуулиар хамгаалагдсан.</p>
          <p>
            Анхааруулга: Энэ цахим хуудас нь мэдлэг, өөрийгөө эргэцүүлэх зорилготой бөгөөд мэргэжлийн эмчийн онош, эмчилгээг орлохгүй.
          </p>
        </div>
      </div>
    </footer>
  );
}
