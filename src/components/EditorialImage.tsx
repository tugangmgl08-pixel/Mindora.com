import { useState } from 'react';

interface EditorialImageProps {
  src?: string;
  alt: string;
  caption?: string;
  className?: string;
  aspectClass?: string;
}

export function EditorialImage({
  src,
  alt,
  caption,
  className = '',
  aspectClass = 'aspect-[4/3]',
}: EditorialImageProps) {
  const [hasError, setHasError] = useState(false);

  return (
    <figure className={`flex flex-col ${className}`}>
      <div
        className={`relative w-full overflow-hidden rounded-lg bg-[#F1F1EE] border border-neutral-200/80 ${aspectClass}`}
      >
        {src && !hasError ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setHasError(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div
            className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#F4F5F2] via-[#ECEEE9] to-[#E2E6DF] p-6 text-center"
            role="img"
            aria-label={alt}
          >
            <svg
              className="mb-3 h-10 w-10 text-[#1B4332]/40"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.25"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v10M7 12h10" strokeLinecap="round" />
            </svg>
            <span className="max-w-xs text-sm font-medium text-neutral-600">{alt}</span>
          </div>
        )}
      </div>
      {caption && (
        <figcaption className="mt-2.5 font-serif text-sm italic text-neutral-500">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
