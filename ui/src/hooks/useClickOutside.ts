import { RefObject, useEffect } from "react";

/** Closes a popover when clicking outside the ref element(s). */
export function useClickOutside(
  ref: RefObject<HTMLElement> | RefObject<HTMLElement>[],
  onClose: () => void,
  enabled: boolean,
) {
  useEffect(() => {
    if (!enabled) return;
    const refs = Array.isArray(ref) ? ref : [ref];
    const close = (e: MouseEvent) => {
      const target = e.target as Node;
      if (refs.some((r) => r.current?.contains(target))) return;
      onClose();
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [ref, onClose, enabled]);
}
