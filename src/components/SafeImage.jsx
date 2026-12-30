import { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { getResponsivePicture, IMAGE_FOCAL_POSITIONS } from '../data/imageManifest.js';

// Responsive, error-loop-safe image component (Phase 08).
// Automatically serves AVIF 480w/960w <picture> sources for canonical /images/* assets
// and falls back to the Forest Green "Photo coming soon" card if missing or broken.
export default function SafeImage({
  src,
  alt = '',
  className = '',
  fallbackClassName = '',
  style,
  sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 40vw',
  loading = 'lazy',
  decoding = 'async',
  fetchPriority,
  ...rest
}) {
  const [failedSrc, setFailedSrc] = useState(null);

  if (!src || failedSrc === src) {
    return (
      <div
        role={alt ? 'img' : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
        data-image-fallback=""
        className={`${className} ${fallbackClassName} flex flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-[#1A4A42] to-[#0E2E28] overflow-hidden`}
        style={style}
      >
        <ImageIcon className="w-5 h-5 text-[#E7BE7B]/80 shrink-0" strokeWidth={1.5} aria-hidden="true" />
        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D6E4DB] text-center px-2">
          Photo coming soon
        </span>
      </div>
    );
  }

  const responsive = getResponsivePicture(src);
  const focalPosition = IMAGE_FOCAL_POSITIONS[src];
  const hasExplicitPosition = /object-\[|object-top|object-bottom/.test(className) || style?.objectPosition;
  const resolvedStyle =
    focalPosition && !hasExplicitPosition ? { objectPosition: focalPosition, ...style } : style;
  const imgProps = {
    src,
    alt,
    className,
    style: resolvedStyle,
    loading,
    decoding,
    fetchPriority,
    onError: () => setFailedSrc(src),
    ...rest,
  };

  if (responsive) {
    return (
      <picture className="contents">
        <source type="image/avif" srcSet={responsive.avifSrcSet} sizes={sizes} />
        <img {...imgProps} />
      </picture>
    );
  }

  return <img {...imgProps} />;
}
