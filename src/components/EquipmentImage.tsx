import React, { useEffect, useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { resolveFileToBlobUrl } from '../lib/fileStorage';
import { isSafeEquipmentImageUrl } from '../utils/equipmentImageUtils';
import { cn } from '../lib/utils';

interface EquipmentImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  imgClassName?: string;
  fallback?: React.ReactNode;
  onClick?: (resolvedSrc: string) => void;
}

export default function EquipmentImage({
  src,
  alt,
  className,
  imgClassName,
  fallback,
  onClick,
}: EquipmentImageProps) {
  const raw = String(src ?? '').trim();
  const isValid = isSafeEquipmentImageUrl(raw);
  const needsAsyncResolve =
    isValid && (raw.startsWith('fsblob:') || raw.startsWith('idb:'));

  const [resolvedUrl, setResolvedUrl] = useState<string>(
    isValid && !needsAsyncResolve ? raw : ''
  );
  const [hasError, setHasError] = useState<boolean>(false);

  useEffect(() => {
    setHasError(false);

    if (!isValid) {
      setResolvedUrl('');
      return;
    }

    if (!needsAsyncResolve) {
      setResolvedUrl(raw);
      return;
    }

    let cancelled = false;
    let cleanupFn: (() => void) | undefined;

    void resolveFileToBlobUrl(raw, 'image/jpeg', 'equipment.jpg')
      .then((res) => {
        if (cancelled) {
          res.cleanup();
          return;
        }
        cleanupFn = res.cleanup;
        if (res.isArchivalSummary) {
          setHasError(true);
          setResolvedUrl('');
        } else {
          setResolvedUrl(res.url);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setHasError(true);
          setResolvedUrl('');
        }
      });

    return () => {
      cancelled = true;
      cleanupFn?.();
    };
  }, [raw, isValid, needsAsyncResolve]);

  if (!isValid || hasError || !resolvedUrl) {
    return (
      <div
        className={cn(
          'flex items-center justify-center bg-surface-container-low text-primary/45 overflow-hidden',
          className
        )}
      >
        {fallback ?? <ImageIcon size={16} />}
      </div>
    );
  }

  const imageEl = (
    <img
      src={resolvedUrl}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={cn('w-full h-full object-cover', imgClassName)}
    />
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onClick(resolvedUrl);
        }}
        title={`معاينة صورة: ${alt}`}
        className={cn(
          'overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-transform hover:scale-[1.03]',
          className
        )}
      >
        {imageEl}
      </button>
    );
  }

  return <div className={cn('overflow-hidden', className)}>{imageEl}</div>;
}
