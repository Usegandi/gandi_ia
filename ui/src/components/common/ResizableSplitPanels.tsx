import React, { useEffect, useRef, useState } from 'react';

interface ResizableSplitPanelsProps {
  left: React.ReactNode;
  right: React.ReactNode;
  storageKey?: string;
  defaultLeftPercent?: number;
  minLeft?: number;
  minRight?: number;
  desktopMinWidth?: number;
  className?: string;
}

const ResizableSplitPanels: React.FC<ResizableSplitPanelsProps> = ({
  left,
  right,
  storageKey,
  defaultLeftPercent = 33,
  minLeft = 260,
  minRight = 360,
  desktopMinWidth = 1024,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const didDrag = useRef(false);
  const leftPercentRef = useRef(defaultLeftPercent);

  const [leftPercent, setLeftPercent] = useState(() => {
    if (!storageKey) return defaultLeftPercent;
    const saved = localStorage.getItem(storageKey);
    const parsed = saved ? Number(saved) : NaN;
    return Number.isFinite(parsed) ? parsed : defaultLeftPercent;
  });
  leftPercentRef.current = leftPercent;
  const [rightHeight, setRightHeight] = useState<number>();
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(`(min-width: ${desktopMinWidth}px)`);
    const updateDesktop = () => setIsDesktop(media.matches);
    updateDesktop();
    media.addEventListener('change', updateDesktop);
    return () => media.removeEventListener('change', updateDesktop);
  }, [desktopMinWidth]);

  useEffect(() => {
    const el = rightRef.current;
    if (!el || !isDesktop) {
      setRightHeight(undefined);
      return;
    }

    const update = () => setRightHeight(el.offsetHeight);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [isDesktop, right]);

  useEffect(() => {
    const onMove = (event: MouseEvent) => {
      if (!dragging.current || !containerRef.current) return;
      didDrag.current = true;
      const rect = containerRef.current.getBoundingClientRect();
      const leftPx = event.clientX - rect.left;
      const rightPx = rect.width - leftPx;
      if (leftPx < minLeft || rightPx < minRight) return;
      setLeftPercent((leftPx / rect.width) * 100);
    };

    const onUp = () => {
      if (!dragging.current) return;
      dragging.current = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      if (didDrag.current && storageKey) {
        localStorage.setItem(storageKey, String(leftPercentRef.current));
      }
      didDrag.current = false;
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [minLeft, minRight, storageKey]);

  const startDrag = (event: React.MouseEvent) => {
    event.preventDefault();
    dragging.current = true;
    didDrag.current = false;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  };

  if (!isDesktop) {
    return (
      <div className={`flex flex-col gap-6 ${className}`}>
        <div ref={rightRef}>{right}</div>
        <div className="max-h-72 overflow-hidden">{left}</div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className={`flex items-start ${className}`}>
      <div
        className="shrink-0 min-w-0 overflow-hidden"
        style={{ width: `${leftPercent}%`, height: rightHeight }}
      >
        {left}
      </div>

      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Ajustar ancho de paneles"
        onMouseDown={startDrag}
        className="w-3 shrink-0 self-stretch cursor-col-resize flex items-center justify-center group touch-none"
      >
        <div className="w-1 h-16 rounded-full bg-slate-200 group-hover:bg-cyan-500 group-active:bg-cyan-600 transition-colors" />
      </div>

      <div ref={rightRef} className="flex-1 min-w-0">
        {right}
      </div>
    </div>
  );
};

export default ResizableSplitPanels;
