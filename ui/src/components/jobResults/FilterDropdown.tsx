import { ReactNode, createContext, useContext, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { createPortal } from "react-dom";
import { ChevronDown } from "lucide-react";
import { useClickOutside } from "../../hooks/useClickOutside";
import {
  filterPanelClass,
  filterPanelPortalClass,
  filterTriggerClass,
} from "./filterDropdownStyles";

const CloseContext = createContext<() => void>(() => {});

export const useFilterDropdownClose = () => useContext(CloseContext);

interface FilterDropdownProps {
  label: string;
  children: ReactNode;
  portal?: boolean;
  panelWidth?: number;
}

const FilterDropdown: React.FC<FilterDropdownProps> = ({ label, children, portal = true, panelWidth }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [panelStyle, setPanelStyle] = useState<CSSProperties>({});
  const close = () => setOpen(false);
  useClickOutside([ref, panelRef], close, open);

  useLayoutEffect(() => {
    if (!open || !portal || !ref.current) return;
    const update = () => {
      const rect = ref.current!.getBoundingClientRect();
      setPanelStyle({
        position: "fixed",
        top: rect.bottom + 4,
        left: rect.left,
        width: panelWidth ?? Math.max(rect.width, 220),
        zIndex: 200,
      });
    };
    update();
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, [open, portal, panelWidth]);

  const panel = (
    <div
      ref={panelRef}
      className={portal ? filterPanelPortalClass : filterPanelClass}
      style={portal ? panelStyle : undefined}
    >
      {children}
    </div>
  );

  return (
    <CloseContext.Provider value={close}>
      <div ref={ref} className="relative">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className={filterTriggerClass}
          aria-expanded={open}
        >
          <span className="truncate text-left">{label}</span>
          <ChevronDown
            className={`w-4 h-4 shrink-0 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>
        {open && (portal ? createPortal(panel, document.body) : panel)}
      </div>
    </CloseContext.Provider>
  );
};

export default FilterDropdown;
