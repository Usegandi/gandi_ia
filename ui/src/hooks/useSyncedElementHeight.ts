import { useEffect, useRef, useState } from 'react';

/** Mirrors another element's height (e.g. terminal panel matching a results table). */
export function useSyncedElementHeight<T extends HTMLElement>(
  deps: unknown[] = [],
  minWidth = 1024
) {
  const ref = useRef<T>(null);
  const [height, setHeight] = useState<number | undefined>();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const media = window.matchMedia(`(min-width: ${minWidth}px)`);

    const update = () => {
      setHeight(media.matches ? el.offsetHeight : undefined);
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    media.addEventListener('change', update);

    return () => {
      observer.disconnect();
      media.removeEventListener('change', update);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { ref, height };
}
