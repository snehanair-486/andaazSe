import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, BookOpen, Loader2, Mic, RefreshCw } from 'lucide-react';
import { useRecipes } from '../context/RecipeContext';
import SearchBar from '../components/SearchBar';
import CategoryFilter from '../components/CategoryFilter';
import RecipeGrid from '../components/RecipeGrid';
import RecipeEditorModal from '../components/RecipeEditorModal';

const LANGUAGE_FILTERS = ['All', 'English', 'Hindi', 'Tamil'];

export default function Cookbook() {
  const {
    savedRecipes,
    isLoading,
    apiError,
    refreshRecipes,
    updateRecipe,
    deleteRecipe,
    showToast,
  } = useRecipes();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeLanguage, setActiveLanguage] = useState('All');
  const [editingRecipe, setEditingRecipe] = useState(null);

  const languageCounts = useMemo(() => {
    const counts = { All: savedRecipes.length };
    LANGUAGE_FILTERS.forEach((lang) => {
      if (lang !== 'All') {
        counts[lang] = savedRecipes.filter(
          (r) => (r.transcriptLanguage || '').toLowerCase() === lang.toLowerCase()
        ).length;
      }
    });
    return counts;
  }, [savedRecipes]);

  const filteredSaved = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return savedRecipes.filter((recipe) => {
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
        recipe.ingredients?.some((i) => (i.name || '').toLowerCase().includes(q))
      );
    });
  }, [savedRecipes, searchQuery, activeLanguage]);

  const handleRemove = async (recipe) => {
    const confirmed = window.confirm(
      `Permanently delete "${recipe.recipeName}" from your family cookbook database?`
    );
    if (!confirmed) return;

    try {
      await deleteRecipe(recipe.recipeId);
    } catch (err) {
      showToast(err.message || 'Could not delete recipe. Please try again.', 'info');
    }
  };

  return (
    <div className="paper-surface min-h-[calc(100vh-74px)] pb-20 pt-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#E8CEB8] pb-8 sm:flex-row sm:items-end">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#C66B45]">
              <BookOpen className="h-3.5 w-3.5" />
              Personal Heirloom Collection
            </p>
            <h1 className="font-display mt-2 text-3xl font-bold text-[#51372C] sm:text-4xl">
              My Family Cookbook
            </h1>
            <p className="mt-2 max-w-xl text-sm text-[#765B4E]">
              {savedRecipes.length === 0
                ? 'Your cookbook shelves are waiting for their first family dish.'
                : `${savedRecipes.length} preserved ${
                    savedRecipes.length === 1 ? 'recipe' : 'recipes'
                  } stored permanently in SQLite. Open, edit, or cook anytime.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => refreshRecipes()}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E8CEB8] bg-[#FFFDF9] px-4 py-2.5 text-xs font-semibold text-[#765B4E] transition hover:bg-[#F5E3D5] hover:text-[#51372C]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </button>
            <Link
              to="/record"
              className="inline-flex items-center gap-2 rounded-full bg-[#C66B45] px-5 py-2.5 text-sm font-semibold text-[#FFF9F0] shadow-sm transition hover:bg-[#A95432]"
            >
              <Mic className="h-4 w-4" />
              Add Recipe
            </Link>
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
              className="rounded-full border border-[#E5B8AC] bg-[#FFFDF9] px-4 py-1.5 text-xs font-semibold text-[#51372C] hover:bg-[#F5E3D5]"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading State */}
        {isLoading ? (
          <div className="mt-16 flex flex-col items-center justify-center py-12 text-[#765B4E]">
            <Loader2 className="h-8 w-8 animate-spin text-[#C66B45]" />
            <p className="mt-3 text-sm font-medium">Opening your family cookbook…</p>
          </div>
        ) : savedRecipes.length === 0 ? (
          <div className="mt-12 rounded-[2rem] border-2 border-dashed border-[#DCC2AC] bg-[#FCF3E6]/70 px-6 py-16 text-center sm:py-20">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F5E3D5] text-[#C66B45]">
              <BookOpen className="h-8 w-8" />
            </div>
            <h2 className="font-display mt-5 text-2xl font-bold text-[#51372C]">
              Your cookbook is empty
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#765B4E]">
              Record a loved one explaining their favourite dish, transcribe it with Groq, and
              save the structured recipe right here.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                to="/record"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#C66B45] px-6 py-3 text-sm font-semibold text-[#FFF9F0] transition hover:bg-[#A95432]"
              >
                <Mic className="h-4 w-4" />
                Preserve a Recipe
              </Link>
              <Link
                to="/dashboard"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#D9BC9F] bg-[#FFFDF9] px-6 py-3 text-sm font-semibold text-[#51372C] transition hover:bg-[#F5E3D5]"
              >
                Go to Dashboard
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Search & Filters */}
            <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <CategoryFilter
                categories={LANGUAGE_FILTERS}
                activeCategory={activeLanguage}
                onSelect={setActiveLanguage}
                counts={languageCounts}
              />
              <SearchBar
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Search saved recipes…"
                className="md:max-w-xs"
              />
            </div>

            {/* Grid */}
            <div className="mt-8">
              <RecipeGrid
                recipes={filteredSaved}
                showCookbookActions
                onEdit={(recipe) => setEditingRecipe(recipe)}
                onRemove={handleRemove}
                emptyState={
                  <div className="rounded-3xl border border-dashed border-[#DCC2AC] bg-[#FCF3E6]/70 px-6 py-16 text-center">
                    <p className="font-display text-xl font-bold text-[#51372C]">
                      No saved recipes match your search
                    </p>
                    <p className="mt-2 text-sm text-[#765B4E]">
                      Try clearing your search term or switching back to "All".
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setActiveLanguage('All');
                      }}
                      className="mt-5 rounded-full bg-[#51372C] px-5 py-2.5 text-xs font-semibold text-[#FFF9F0] transition hover:bg-[#3A251D]"
                    >
                      Show All Saved
                    </button>
                  </div>
                }
              />
            </div>
          </>
        )}
      </div>

      {/* Edit Modal */}
      {editingRecipe && (
        <RecipeEditorModal
          recipe={editingRecipe}
          onSave={(updates) => updateRecipe(editingRecipe.recipeId, updates)}
          onClose={() => setEditingRecipe(null)}
        />
      )}
    </div>
  );
}
