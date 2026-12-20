import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { BookHeart, Menu, Mic, X } from 'lucide-react';
import { useRecipes } from '../context/RecipeContext';

function BrandMark() {
  return (
    <svg
      width="34"
      height="34"
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="11" fill="#C66B45" />
      {/* Gentle steam / soundwave rising from the vessel */}
      <path
        d="M13 13.5C13 11.8 14.2 11.5 14.2 9.8"
        stroke="#FFF9F0"
        strokeWidth="1.7"
        strokeLinecap="round"
        opacity="0.9"
      />
      <path
        d="M18 12.8C18 10.7 19.3 10.2 19.3 8.2"
        stroke="#FFF9F0"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M23 13.5C23 11.8 24 11.5 24 10"
        stroke="#FFF9F0"
        strokeWidth="1.7"
        strokeLinecap="round"
        opacity="0.9"
      />
      {/* Traditional terracotta handi silhouette */}
      <path
        d="M10.5 17.5C10.5 16.95 10.95 16.5 11.5 16.5H24.5C25.05 16.5 25.5 16.95 25.5 17.5C25.5 22.8 22.6 26.8 18 26.8C13.4 26.8 10.5 22.8 10.5 17.5Z"
        fill="#FFF9F0"
      />
      <path
        d="M9 17H27"
        stroke="#FFF9F0"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

const navItems = [
  { to: '/', label: 'Home', end: true },
  { to: '/dashboard', label: 'Explore Recipes', end: false },
  { to: '/cookbook', label: 'My Cookbook', end: false, showCount: true },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { savedIds } = useRecipes();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-300 ${
        scrolled
          ? 'bg-[#FFF9F0]/95 backdrop-blur-md border-b border-[#E8CEB8]/70 shadow-[0_4px_20px_-8px_rgba(81,55,44,0.12)]'
          : 'bg-[#FFF9F0]/88 backdrop-blur-sm border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-[74px] max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          className="group flex items-center gap-2.5 focus:outline-none"
          aria-label="Andaaz Se Home"
        >
          <span className="transition-transform duration-300 group-hover:scale-105">
            <BrandMark />
          </span>
          <div className="leading-none">
            <span className="font-display block text-[1.35rem] font-bold tracking-tight text-[#51372C]">
              Andaaz <span className="italic font-medium text-[#C66B45]">Se</span>
            </span>
            <span className="hidden text-[10px] font-medium uppercase tracking-[0.16em] text-[#78866B] sm:block mt-0.5">
              Family Cookbook
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `relative flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200 ${
                  isActive
                    ? 'bg-[#F5E3D5]/80 text-[#51372C]'
                    : 'text-[#765B4E] hover:bg-[#F5E3D5]/45 hover:text-[#51372C]'
                }`
              }
            >
              {item.showCount && <BookHeart className="h-4 w-4 text-[#C66B45]" />}
              {item.label}
              {item.showCount && savedIds.length > 0 && (
                <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C66B45] px-1.5 text-[11px] font-semibold text-[#FFF9F0]">
                  {savedIds.length}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden items-center gap-3 md:flex">
          <Link
            to="/record"
            className="inline-flex items-center gap-2 rounded-full bg-[#C66B45] px-5 py-2.5 text-sm font-semibold text-[#FFF9F0] shadow-[0_6px_16px_-6px_rgba(198,107,69,0.65)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#A95432]"
          >
            <Mic className="h-4 w-4" />
            Preserve a Recipe
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E8CEB8] bg-[#FCF3E6] text-[#51372C] transition hover:bg-[#F5E3D5] md:hidden"
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E8CEB8]/80 bg-[#FFF9F0] px-4 pb-5 pt-3 shadow-lg md:hidden animate-fade-rise">
          <nav className="flex flex-col gap-1.5" aria-label="Mobile navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition ${
                    isActive
                      ? 'bg-[#F5E3D5] text-[#51372C]'
                      : 'text-[#765B4E] hover:bg-[#FCF3E6] hover:text-[#51372C]'
                  }`
                }
              >
                <span className="flex items-center gap-2">
                  {item.showCount && <BookHeart className="h-4 w-4 text-[#C66B45]" />}
                  {item.label}
                </span>
                {item.showCount && (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C66B45] px-1.5 text-[11px] font-semibold text-[#FFF9F0]">
                    {savedIds.length}
                  </span>
                )}
              </NavLink>
            ))}
            <Link
              to="/record"
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-[#C66B45] px-5 py-3 text-sm font-semibold text-[#FFF9F0] transition hover:bg-[#A95432]"
            >
              <Mic className="h-4 w-4" />
              Preserve a Recipe
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
