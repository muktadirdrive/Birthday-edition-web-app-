import { useLayoutEffect, useRef, useState } from 'react';
import { ImageIcon } from 'lucide-react';

interface PhotoFrameProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  label?: string;
  loading?: 'lazy' | 'eager';
  sizes?: string;
  objectPosition?: string;
}

export function PhotoFrame({
  src,
  alt,
  className = '',
  imgClassName = '',
  label,
  loading = 'lazy',
  sizes = '(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw',
  objectPosition,
}: PhotoFrameProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useLayoutEffect(() => {
    setFailed(false);
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  if (failed) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center bg-[#D9D3C5]/60 border border-[#111111]/15 text-[#111111]/70 p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageIcon className="w-6 h-6 mb-2 text-[#F59E0B]" aria-hidden="true" />
        <span className="font-grotesk text-xs font-medium tracking-wide">
          {label || alt}
        </span>
        <span className="font-grotesk text-[11px] text-[#111111]/50 mt-1">
          Replace {src}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#D9D3C5]/40 ${className}`}>
      {!loaded && (
        <div
          className="absolute inset-0 bg-[#D9D3C5]/50 animate-pulse"
          aria-hidden="true"
        />
      )}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading={loading}
        decoding="async"
        sizes={sizes}
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        style={objectPosition ? { objectPosition } : undefined}
        className={`w-full h-full object-cover transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        } ${imgClassName}`}
      />
    </div>
  );
}
