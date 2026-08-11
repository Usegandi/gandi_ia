import { useState } from "react";
import { X } from "lucide-react";
import {
  filterOptionClass,
  filterOptionSelectedClass,
} from "./filterDropdownStyles";
import FilterDropdown, { useFilterDropdownClose } from "./FilterDropdown";

export interface FilterSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface FilterSelectProps {
  value: string;
  options: FilterSelectOption[];
  onChange: (value: string) => void;
  placeholder: string;
  onClear?: () => void;
  panelWidth?: number;
}

const FilterSelectList: React.FC<Omit<FilterSelectProps, "placeholder" | "onClear">> = ({
  value,
  options,
  onChange,
}) => {
  const close = useFilterDropdownClose();
  const [searchTerm, setSearchTerm] = useState("");

  const filteredOptions = options.filter((option) =>
    option.label.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col max-h-[320px]">
      {options.length > 5 && (
        <div className="p-2 border-b border-slate-100 shrink-0">
          <input
            type="text"
            placeholder="Buscar..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-cyan-500 transition"
          />
        </div>
      )}
      <div className="overflow-y-auto flex-1 p-1">
        {filteredOptions.map((option) => (
          <button
            key={option.value || "__empty__"}
            type="button"
            disabled={option.disabled}
            onClick={() => {
              if (option.disabled) return;
              onChange(option.value);
              close();
            }}
            className={`${filterOptionClass} ${value === option.value ? filterOptionSelectedClass : ""} ${
              option.disabled ? "opacity-50 cursor-not-allowed hover:bg-transparent" : ""
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
};

const FilterSelect: React.FC<FilterSelectProps> = ({
  value,
  options,
  onChange,
  placeholder,
  onClear,
  panelWidth
}) => {
  const selectedLabel = value ? (options.find((o) => o.value === value)?.label ?? placeholder) : placeholder;

  return (
    <div className="relative flex items-center w-full">
      <div className="flex-1 min-w-0">
        <FilterDropdown label={selectedLabel} panelWidth={panelWidth}>
          <FilterSelectList value={value} options={options} onChange={onChange} />
        </FilterDropdown>
      </div>
      {onClear && value && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClear();
          }}
          title="Limpiar filtro"
          className="absolute right-9 p-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};

export default FilterSelect;
