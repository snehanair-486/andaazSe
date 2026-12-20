export default function CategoryFilter({
  categories,
  activeCategory,
  onSelect,
  counts = null,
}) {
  return (
    <div
      className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1"
      role="tablist"
      aria-label="Filter recipes by category"
    >
      {categories.map((category) => {
        const isActive = activeCategory === category;
        const count = counts ? counts[category] : null;
        return (
          <button
            key={category}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(category)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition-all duration-200 ${
              isActive
                ? 'border-[#51372C] bg-[#51372C] text-[#FFF9F0] shadow-sm'
                : 'border-[#E8CEB8] bg-[#FFFDF9] text-[#765B4E] hover:border-[#C66B45]/50 hover:bg-[#F5E3D5]/60 hover:text-[#51372C]'
            }`}
          >
            <span>{category}</span>
            {typeof count === 'number' && (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none ${
                  isActive ? 'bg-[#FFF9F0]/20 text-[#FFF9F0]' : 'bg-[#F5E3D5] text-[#51372C]'
                }`}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
