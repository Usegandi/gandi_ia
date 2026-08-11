interface PaginationBarProps {
  page: number;
  totalPages: number;
  totalCount: number;
  itemLabel: string;
  itemLabelPlural?: string;
  onPageChange: (page: number) => void;
  className?: string;
}

const PaginationBar: React.FC<PaginationBarProps> = ({
  page,
  totalPages,
  totalCount,
  itemLabel,
  itemLabelPlural,
  onPageChange,
  className = "flex items-center justify-between bg-white/55 backdrop-blur-md border border-slate-100 px-6 py-4 rounded-[2rem] shadow-sm",
}) => {
  if (totalCount <= 0) return null;

  const label = totalCount === 1 ? itemLabel : (itemLabelPlural ?? `${itemLabel}s`);

  return (
    <div className={className}>
      <span className="text-sm text-slate-500 font-medium">
        {totalCount} {label} · Página {page} de {totalPages}
      </span>
      {totalPages > 1 && (
        <div className="flex gap-2">
          <button
            type="button"
            disabled={page === 1}
            onClick={() => onPageChange(Math.max(1, page - 1))}
            className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 disabled:opacity-40 hover:bg-slate-50"
          >
            Anterior
          </button>
          <button
            type="button"
            disabled={page === totalPages}
            onClick={() => onPageChange(Math.min(totalPages, page + 1))}
            className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 disabled:opacity-40 hover:bg-slate-50"
          >
            Siguiente
          </button>
        </div>
      )}
    </div>
  );
};

export default PaginationBar;
