import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  BookHeart,
  Clock,
  Globe2,
  Loader2,
  Mic,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { useRecipes } from '../context/RecipeContext';
import SearchBar from '../components/SearchBar';
import CategoryFilter from '../components/CategoryFilter';
import RecipeGrid from '../components/RecipeGrid';

const LANGUAGE_FILTERS = ['All', 'English', 'Hindi', 'Tamil'];

export default function Dashboard() {
  const { recipes, isLoading, apiError, refreshRecipes } = useRecipes();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeLanguage, setActiveLanguage] = useState('All');

  const uniqueLanguages = useMemo(() => {
    const langs = new Set(recipes.map((r) => r.transcriptLanguage).filter(Boolean));
    return langs.size;
  }, [recipes]);

  const languageCounts = useMemo(() => {
    const counts = { All: recipes.length };
    LANGUAGE_FILTERS.forEach((lang) => {
      if (lang !== 'All') {
        counts[lang] = recipes.filter(
          (r) => (r.transcriptLanguage || '').toLowerCase() === lang.toLowerCase()
        ).length;
      }
    });
    return counts;
  }, [recipes]);

  const filteredRecipes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return recipes.filter((recipe) => {
      const matchesLang =
        activeLanguage === 'All' ||
        (recipe.transcriptLanguage || '').toLowerCase() === activeLanguage.toLowerCase();
      if (!matchesLang) return false;
      if (!q) return true;
      return (
        recipe.recipeName?.toLowerCase().includes(q) ||
        recipe.subtitle?.toLowerCase().includes(q) ||
        recipe.category?.toLowerCase().includes(q) ||
        recipe.region?.toLowerCase().includes(q) ||
        recipe.contributorName?.toLowerCase().includes(q) ||
        recipe.transcriptLanguage?.toLowerCase().includes(q) ||
        recipe.originalTranscript?.toLowerCase().includes(q) ||
        recipe.ingredients?.some((i) => (i.name || '').toLowerCase().includes(q))
      );
    });
  }, [recipes, searchQuery, activeLanguage]);

  const recentlyAdded = useMemo(() => recipes.slice(0, 3), [recipes]);

  return (
    <div className="paper-surface min-h-[calc(100vh-74px)] pb-20 pt-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Welcome Header */}
        <div className="flex flex-col justify-between gap-6 rounded-[2rem] border border-[#E8CEB8] bg-[#FCF3E6] p-6 shadow-[0_10px_28px_-14px_rgba(81,55,44,0.12)] sm:flex-row sm:items-center sm:p-9">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C66B45]">
              Welcome back to your kitchen
            </p>
            <h1 className="font-display mt-2 text-3xl font-bold text-[#51372C] sm:text-4xl">
              Your Family Recipe Archive
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#765B4E]">
              Every recipe here is saved permanently in your local SQLite cookbook. Record a new
              voice story anytime to grow your archive.
            </p>
          </div>
          <Link
            to="/record"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#C66B45] px-6 py-3.5 text-sm font-semibold text-[#FFF9F0] shadow-[0_10px_22px_-8px_rgba(198,107,69,0.6)] transition hover:-translate-y-0.5 hover:bg-[#A95432]"
          >
            <Mic className="h-4 w-4" />
            Record a New Recipe
          </Link>
        </div>

        {/* Summary Stats */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Link
            to="/cookbook"
            className="group flex items-center gap-4 rounded-2xl border border-[#E8CEB8] bg-[#FFFDF9] p-5 shadow-sm transition hover:border-[#C66B45]/50 hover:shadow-md"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F5E3D5] text-[#C66B45] transition group-hover:bg-[#C66B45] group-hover:text-[#FFF9F0]">
              <BookHeart className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-2xl font-bold text-[#51372C]">{recipes.length}</p>
              <p className="text-xs font-medium text-[#765B4E]">Saved in My Cookbook</p>
            </div>
          </Link>

          <div className="flex items-center gap-4 rounded-2xl border border-[#E8CEB8] bg-[#FFFDF9] p-5 shadow-sm">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E8EDE3] text-[#5F6C54]">
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-2xl font-bold text-[#51372C]">
                {recipes.filter((r) => r.audioFileName).length}
              </p>
              <p className="text-xs font-medium text-[#765B4E]">With Voice Recordings</p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-[#E8CEB8] bg-[#FFFDF9] p-5 shadow-sm">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F5E3D5] text-[#51372C]">
              <Globe2 className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-2xl font-bold text-[#51372C]">{uniqueLanguages}</p>
              <p className="text-xs font-medium text-[#765B4E]">Languages Represented</p>
            </div>
          </div>
        </div>

        {/* Backend Error Banner */}
        {apiError && (
          <div
            role="alert"
            className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5B8AC] bg-[#FDF2EE] px-5 py-4 text-sm text-[#8C3D20]"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{apiError}</span>
            </div>
            <button
              type="button"
              onClick={() => refreshRecipes()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFDF9] px-4 py-1.5 text-xs font-semibold text-[#51372C] border border-[#E5B8AC] hover:bg-[#F5E3D5]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        {/* Loading State */}
        {isLoading ? (
          <div className="mt-16 flex flex-col items-center justify-center py-12 text-[#765B4E]">
            <Loader2 className="h-8 w-8 animate-spin text-[#C66B45]" />
            <p className="mt-3 text-sm font-medium">Loading recipes from your database…</p>
          </div>
        ) : recipes.length === 0 ? (
          <div className="mt-12 rounded-[2rem] border-2 border-dashed border-[#DCC2AC] bg-[#FCF3E6]/70 px-6 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F5E3D5] text-[#C66B45]">
              <Mic className="h-8 w-8" />
            </div>
            <h2 className="font-display mt-5 text-2xl font-bold text-[#51372C]">
              No family recipes saved yet
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#765B4E]">
              Record or upload your first family recipe to transcribe it with Groq Whisper and
              preserve it permanently in SQLite.
            </p>
            <Link
              to="/record"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#C66B45] px-7 py-3.5 text-sm font-semibold text-[#FFF9F0] shadow-sm transition hover:bg-[#A95432]"
            >
              <Mic className="h-4 w-4" />
              Preserve Your First Recipe
            </Link>
          </div>
        ) : (
          <>
            {/* Recently Added Strip */}
            <section className="mt-12">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#C66B45]" />
                <h2 className="font-display text-2xl font-bold text-[#51372C]">
                  Recently Added
                </h2>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                {recentlyAdded.map((recipe) => (
                  <Link
                    key={recipe.recipeId}
                    to={`/recipe/${recipe.recipeId}`}
                    className="group flex items-center gap-3.5 rounded-2xl border border-[#E8CEB8]/90 bg-[#FFFDF9] p-3 shadow-sm transition hover:-translate-y-0.5 hover:border-[#C66B45]/50 hover:shadow-md"
                  >
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#F5E3D5]">
                      {recipe.image ? (
                        <img
                          src={recipe.image}
                          alt={recipe.recipeName}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <Sparkles className="h-6 w-6 text-[#C66B45]/75" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display truncate text-base font-bold text-[#51372C] group-hover:text-[#C66B45]">
                        {recipe.recipeName}
                      </h3>
                      <p className="truncate text-xs text-[#765B4E]">
                        By {recipe.contributorName}
                      </p>
                      <p className="mt-1 text-[11px] font-semibold text-[#5F6C54]">
                        {recipe.cookingTime || 'Time flexible'} · {recipe.transcriptLanguage}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>

            {/* Search & Filter Library */}
            <section className="mt-14">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#51372C] sm:text-3xl">
                    Explore Saved Recipes
                  </h2>
                  <p className="mt-1 text-sm text-[#765B4E]">
                    Showing {filteredRecipes.length} of {recipes.length} saved recipes
                  </p>
                </div>
                <SearchBar
                  value={searchQuery}
                  onChange={setSearchQuery}
                  className="md:max-w-sm"
                />
              </div>

              <div className="mt-5">
                <CategoryFilter
                  categories={LANGUAGE_FILTERS}
                  activeCategory={activeLanguage}
                  onSelect={setActiveLanguage}
                  counts={languageCounts}
                />
              </div>

              <div className="mt-8">
                <RecipeGrid
                  recipes={filteredRecipes}
                  emptyState={
                    <div className="rounded-3xl border border-dashed border-[#DCC2AC] bg-[#FCF3E6]/70 px-6 py-16 text-center">
                      <p className="font-display text-xl font-bold text-[#51372C]">
                        No recipes match your filter
                      </p>
                      <p className="mt-2 text-sm text-[#765B4E]">
                        Try another ingredient, family member name, or clear your search.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setActiveLanguage('All');
                        }}
                        className="mt-5 rounded-full bg-[#51372C] px-5 py-2.5 text-xs font-semibold text-[#FFF9F0] transition hover:bg-[#3A251D]"
                      >
                        Clear Filters
                      </button>
                    </div>
                  }
                />
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
