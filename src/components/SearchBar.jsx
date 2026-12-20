import { Search, X } from 'lucide-react';

export default function SearchBar({
  value,
  onChange,
  placeholder = 'Search by recipe, ingredient, or family member…',
  className = '',
}) {
  return (
    <div className={`relative w-full ${className}`}>
      <Search
        className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#765B4E]"
        aria-hidden="true"
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="Search recipes"
        className="w-full rounded-full border border-[#E8CEB8] bg-[#FFFDF9] py-3 pl-11 pr-10 text-sm text-[#51372C] placeholder-[#9B8275] shadow-[0_4px_14px_-8px_rgba(81,55,44,0.14)] transition focus:border-[#C66B45] focus:outline-none focus:ring-2 focus:ring-[#C66B45]/20"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-3 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-[#765B4E] transition hover:bg-[#F5E3D5] hover:text-[#51372C]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
