import {
  ContactFieldKey,
  CONTACT_FIELD_OPTIONS,
  formatContactFieldsLabel,
} from "../../lib/jobResultsFilters";
import FilterDropdown from "./FilterDropdown";

interface ContactFieldsFilterProps {
  value: ContactFieldKey[];
  onChange: (fields: ContactFieldKey[]) => void;
}

const ContactFieldsFilter: React.FC<ContactFieldsFilterProps> = ({ value, onChange }) => {
  const toggle = (key: ContactFieldKey) => {
    onChange(value.includes(key) ? value.filter((k) => k !== key) : [...value, key]);
  };

  return (
    <FilterDropdown label={formatContactFieldsLabel(value)}>
      {CONTACT_FIELD_OPTIONS.map(({ key, label }) => (
        <label
          key={key}
          className="flex items-center gap-2.5 cursor-pointer text-sm font-medium text-slate-700 px-3 py-2.5 rounded-lg hover:bg-slate-50"
        >
          <input
            type="checkbox"
            checked={value.includes(key)}
            onChange={() => toggle(key)}
            className="w-4 h-4 rounded border-slate-300 text-cyan-500 focus:ring-cyan-500"
          />
          {label}
        </label>
      ))}
      {value.length > 0 && (
        <button
          type="button"
          onClick={() => onChange([])}
          className="mt-1 text-xs font-semibold text-slate-500 hover:text-red-600 px-3 py-2 text-left"
        >
          Limpiar selección
        </button>
      )}
    </FilterDropdown>
  );
};

export default ContactFieldsFilter;
