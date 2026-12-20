import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  ChefHat,
  Clock,
  Copy,
  FileAudio,
  Globe,
  HelpCircle,
  Lightbulb,
  Loader2,
  MapPin,
  Pencil,
  Play,
  Printer,
  Trash2,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import { useRecipes } from '../context/RecipeContext';
import CookingMode from '../components/CookingMode';
import RecipeEditorModal from '../components/RecipeEditorModal';

export default function RecipeDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    getRecipeById,
    loadRecipeById,
    updateRecipe,
    deleteRecipe,
    showToast,
  } = useRecipes();

  const cachedRecipe = getRecipeById(id);
  const [recipe, setRecipe] = useState(cachedRecipe);
  const [loading, setLoading] = useState(!cachedRecipe);
  const [loadError, setLoadError] = useState('');
  const [deleting, setDeleting] = useState(false);

  const [imgError, setImgError] = useState(false);
  const [checkedIngredients, setCheckedIngredients] = useState({});
  const [showCookingMode, setShowCookingMode] = useState(false);
  const [showEditor, setShowEditor] = useState(false);
  const [transcriptOpen, setTranscriptOpen] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    const cached = getRecipeById(id);

    setRecipe(cached);
    setLoading(!cached);
    setLoadError('');
    setImgError(false);
    setCheckedIngredients({});

    loadRecipeById(id)
      .then((fresh) => {
        if (active) {
          setRecipe(fresh);
          setLoadError('');
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          // Keep showing the cached recipe if a background refresh fails transiently
          if (!cached) {
            setLoadError(err.message || 'Recipe not found.');
          }
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [id, loadRecipeById, getRecipeById]);

  if (loading) {
    return (
      <div className="paper-surface flex min-h-[calc(100vh-74px)] flex-col items-center justify-center px-4 py-20 text-[#765B4E]">
        <Loader2 className="h-8 w-8 animate-spin text-[#C66B45]" />
        <p className="mt-3 text-sm font-medium">Loading recipe from database…</p>
      </div>
    );
  }

  if (!recipe && loadError) {
    return (
      <div className="paper-surface flex min-h-[calc(100vh-74px)] items-center justify-center px-4 py-20">
        <div className="max-w-md rounded-3xl border border-[#E8CEB8] bg-[#FFFDF9] p-10 text-center shadow-sm">
          <UtensilsCrossed className="mx-auto h-10 w-10 text-[#C66B45]" />
          <h1 className="font-display mt-4 text-2xl font-bold text-[#51372C]">
            Recipe not found
          </h1>
          <p className="mt-2 text-sm text-[#765B4E]">
            {loadError || 'This family recipe may have been deleted from your cookbook.'}
          </p>
          <Link
            to="/cookbook"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#C66B45] px-6 py-3 text-sm font-semibold text-[#FFF9F0] transition hover:bg-[#A95432]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Cookbook
          </Link>
        </div>
      </div>
    );
  }

  if (!recipe) {
    return (
      <div className="paper-surface flex min-h-[calc(100vh-74px)] items-center justify-center px-4 py-20">
        <div className="max-w-md rounded-3xl border border-[#E8CEB8] bg-[#FFFDF9] p-10 text-center shadow-sm">
          <UtensilsCrossed className="mx-auto h-10 w-10 text-[#C66B45]" />
          <h1 className="font-display mt-4 text-2xl font-bold text-[#51372C]">
            Recipe not found
          </h1>
          <p className="mt-2 text-sm text-[#765B4E]">
            This family recipe may have been deleted from your cookbook.
          </p>
          <Link
            to="/cookbook"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#C66B45] px-6 py-3 text-sm font-semibold text-[#FFF9F0] transition hover:bg-[#A95432]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Cookbook
          </Link>
        </div>
      </div>
    );
  }

  const toggleIngredient = (idx) => {
    setCheckedIngredients((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleCopyIngredients = async () => {
    const text = (recipe.ingredients || [])
      .map((i) => `• ${i.quantity ? `${i.quantity} ` : ''}${i.name}`)
      .join('\n');
    try {
      await navigator.clipboard.writeText(`${recipe.recipeName} — Ingredients\n\n${text}`);
      setCopied(true);
      showToast('Ingredients copied to clipboard.');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Could not copy automatically. Select ingredients to copy.', 'info');
    }
  };

  const handleSaveEdit = async (updates) => {
    const updated = await updateRecipe(recipe.recipeId, updates);
    setRecipe(updated);
  };

  const handleDelete = async () => {
    if (deleting) return;
    const confirmed = window.confirm(
      `Permanently delete "${recipe.recipeName}" from your family cookbook database?`
    );
    if (!confirmed) return;

    setDeleting(true);
    try {
      await deleteRecipe(recipe.recipeId);
      navigate('/cookbook');
    } catch (err) {
      showToast(err.message || 'Could not delete recipe. Please try again.', 'info');
      setDeleting(false);
    }
  };

  return (
    <div className="paper-surface min-h-[calc(100vh-74px)] pb-24 pt-8">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Top Back Navigation & Quick Actions */}
        <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/cookbook"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E8CEB8] bg-[#FFFDF9] px-4 py-2 text-xs font-semibold text-[#51372C] transition hover:bg-[#F5E3D5]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Cookbook
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowEditor(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E8CEB8] bg-[#FFFDF9] px-4 py-2 text-xs font-semibold text-[#51372C] transition hover:bg-[#F5E3D5]"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit Recipe
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E8CEB8] bg-[#FFFDF9] px-3.5 py-2 text-xs font-semibold text-[#51372C] transition hover:bg-[#F5E3D5]"
              aria-label="Print recipe"
            >
              <Printer className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Print</span>
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={handleDelete}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E8CEB8] bg-[#FFFDF9] px-3.5 py-2 text-xs font-semibold text-[#765B4E] transition hover:border-[#B84532] hover:bg-[#FDF0ED] hover:text-[#B84532] disabled:opacity-50"
              aria-label="Delete recipe"
            >
              {deleting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Trash2 className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">Delete</span>
            </button>
          </div>
        </div>

        {/* Hero Recipe Card */}
        <article className="overflow-hidden rounded-[2.25rem] border border-[#E8CEB8] bg-[#FFFDF9] shadow-[0_18px_42px_-18px_rgba(81,55,44,0.16)]">
          <div className="grid lg:grid-cols-12">
            {/* Image */}
            <div className="relative min-h-[260px] bg-[#F5E3D5] lg:col-span-5 lg:min-h-full">
              {!imgError && recipe.image ? (
                <img
                  src={recipe.image}
                  alt={recipe.recipeName}
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div
                  className={`flex h-full min-h-[260px] w-full flex-col items-center justify-center bg-gradient-to-br ${
                    recipe.fallbackGradient || 'from-[#C66B45] to-[#78866B]'
                  } p-8 text-center text-[#FFF9F0]`}
                >
                  <UtensilsCrossed className="h-12 w-12 opacity-90" />
                  <p className="font-display mt-3 text-2xl font-bold">{recipe.recipeName}</p>
                </div>
              )}
            </div>

            {/* Meta Header */}
            <div className="flex flex-col justify-between p-6 sm:p-9 lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  {recipe.category && (
                    <span className="rounded-full bg-[#F5E3D5] px-3 py-1 text-xs font-semibold text-[#51372C]">
                      {recipe.category}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E8EDE3] px-3 py-1 text-xs font-semibold text-[#5F6C54]">
                    <Globe className="h-3 w-3" />
                    {recipe.transcriptLanguage}
                  </span>
                  {recipe.region && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#765B4E]">
                      <MapPin className="h-3 w-3 text-[#C66B45]" />
                      {recipe.region}
                    </span>
                  )}
                  <span className="rounded-full bg-[#FCF3E6] px-3 py-1 text-xs font-semibold text-[#765B4E]">
                    {(recipe.ingredients || []).length} ingredients
                  </span>
                </div>

                <h1 className="font-display mt-4 text-3xl font-bold leading-tight text-[#51372C] sm:text-4xl">
                  {recipe.recipeName}
                </h1>
                {recipe.subtitle && (
                  <p className="mt-2 text-sm leading-relaxed text-[#765B4E] sm:text-base">
                    {recipe.subtitle}
                  </p>
                )}

                {/* Storyteller Credit */}
                <div className="mt-5 flex items-center gap-3 rounded-2xl border border-[#F5E3D5] bg-[#FCF3E6] px-4 py-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#C66B45] text-sm font-bold text-[#FFF9F0]">
                    {(recipe.contributorName || 'F').charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#C66B45]">
                      Shared by
                    </p>
                    <p className="truncate text-sm font-bold text-[#51372C]">
                      {recipe.contributorName}
                      {recipe.relation && (
                        <span className="font-normal text-[#765B4E]"> · {recipe.relation}</span>
                      )}
                    </p>
                  </div>
                </div>

                {recipe.storyNote && (
                  <p className="mt-4 text-sm italic leading-relaxed text-[#765B4E]">
                    “{recipe.storyNote}”
                  </p>
                )}
              </div>

              {/* Time & Servings Grid + Cooking Mode CTA */}
              <div className="mt-6 space-y-5 border-t border-[#F5E3D5] pt-5">
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-2xl border border-[#E8CEB8]/70 bg-[#FFF9F0] p-3 text-center">
                    <Clock className="mx-auto h-4 w-4 text-[#C66B45]" />
                    <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-[#765B4E]">
                      Prep Time
                    </p>
                    <p className="text-sm font-bold text-[#51372C]">
                      {recipe.preparationTime || 'Not stated'}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#E8CEB8]/70 bg-[#FFF9F0] p-3 text-center">
                    <ChefHat className="mx-auto h-4 w-4 text-[#78866B]" />
                    <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-[#765B4E]">
                      Cook Time
                    </p>
                    <p className="text-sm font-bold text-[#51372C]">
                      {recipe.cookingTime || 'Not stated'}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#E8CEB8]/70 bg-[#FFF9F0] p-3 text-center">
                    <Users className="mx-auto h-4 w-4 text-[#51372C]" />
                    <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-[#765B4E]">
                      Servings
                    </p>
                    <p className="text-sm font-bold text-[#51372C]">
                      {recipe.servings || 'Not stated'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!recipe.instructions?.length}
                  onClick={() => setShowCookingMode(true)}
                  className="no-print inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#51372C] px-6 py-3.5 text-sm font-semibold text-[#FFF9F0] shadow-[0_12px_24px_-10px_rgba(81,55,44,0.55)] transition hover:-translate-y-0.5 hover:bg-[#3A251D] disabled:opacity-50"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Start Cooking Mode
                </button>
              </div>
            </div>
          </div>
        </article>

        {/* Ingredients + Steps Two-Column Layout */}
        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Ingredients Panel */}
          <section className="lg:col-span-5">
            <div className="sticky top-24 rounded-3xl border border-[#E8CEB8] bg-[#FFFDF9] p-6 shadow-sm sm:p-7">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-2xl font-bold text-[#51372C]">Ingredients</h2>
                <button
                  type="button"
                  onClick={handleCopyIngredients}
                  className="no-print inline-flex items-center gap-1 rounded-full bg-[#F5E3D5] px-3 py-1.5 text-xs font-semibold text-[#51372C] transition hover:bg-[#E8CEB8]"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-[#5F6C54]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
              <p className="mt-1 text-xs text-[#765B4E]">
                Tap items as you gather them on the counter.
              </p>

              {recipe.ingredients?.length > 0 ? (
                <ul className="mt-5 space-y-2.5">
                  {recipe.ingredients.map((ing, idx) => {
                    const checked = Boolean(checkedIngredients[idx]);
                    return (
                      <li key={idx}>
                        <button
                          type="button"
                          onClick={() => toggleIngredient(idx)}
                          className={`flex w-full items-start gap-3 rounded-2xl border p-3 text-left transition ${
                            checked
                              ? 'border-[#C9D3BF] bg-[#F3F6EF] opacity-75'
                              : 'border-[#F5E3D5] bg-[#FFF9F0]/70 hover:border-[#C66B45]/45'
                          }`}
                        >
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                              checked
                                ? 'border-[#78866B] bg-[#78866B] text-[#FFF9F0]'
                                : 'border-[#D1B59E] bg-[#FFFDF9]'
                            }`}
                          >
                            {checked && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p
                              className={`text-sm leading-snug ${
                                checked ? 'line-through text-[#765B4E]' : 'text-[#51372C]'
                              }`}
                            >
                              {ing.quantity && (
                                <span className="font-bold">{ing.quantity} </span>
                              )}
                              {ing.name}
                            </p>
                            {ing.notes && (
                              <p className="mt-0.5 text-[11px] italic text-[#78866B]">
                                {ing.notes}
                              </p>
                            )}
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-5 text-sm text-[#765B4E]">
                  No ingredients listed yet. Click "Edit Recipe" to add them.
                </p>
              )}
            </div>
          </section>

          {/* Steps + Tips + Uncertainties + Transcript */}
          <div className="space-y-8 lg:col-span-7">
            {/* Step-by-Step Instructions */}
            <section className="rounded-3xl border border-[#E8CEB8] bg-[#FFFDF9] p-6 shadow-sm sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-bold text-[#51372C]">
                  Step-by-Step Instructions
                </h2>
                {recipe.instructions?.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowCookingMode(true)}
                    className="no-print text-xs font-semibold text-[#C66B45] underline-offset-4 hover:underline"
                  >
                    Open large view →
                  </button>
                )}
              </div>

              {recipe.instructions?.length > 0 ? (
                <ol className="mt-6 space-y-6">
                  {recipe.instructions.map((stepObj, idx) => (
                    <li key={idx} className="relative flex gap-4">
                      <div className="flex flex-col items-center">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#C66B45] text-sm font-bold text-[#FFF9F0]">
                          {stepObj.step || idx + 1}
                        </span>
                        {idx < recipe.instructions.length - 1 && (
                          <span className="mt-2 w-px flex-1 bg-[#E8CEB8]" />
                        )}
                      </div>
                      <div className="flex-1 pb-2">
                        <p className="pt-1 text-sm leading-relaxed text-[#51372C]/90 sm:text-[15px]">
                          {stepObj.description}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-5 text-sm text-[#765B4E]">
                  No cooking steps added yet. Click "Edit Recipe" to add them.
                </p>
              )}
            </section>

            {/* Special Family Tips */}
            {recipe.familyTips?.length > 0 && (
              <section className="rounded-3xl border border-[#E8CEB8] bg-[#F5E3D5]/55 p-6 sm:p-7">
                <div className="flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-[#C66B45]" />
                  <h2 className="font-display text-xl font-bold text-[#51372C]">
                    Special Family Tips
                  </h2>
                </div>
                <ul className="mt-4 space-y-2.5">
                  {recipe.familyTips.map((tip, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-[#51372C]"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C66B45]" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Uncertain Details & Clarification Questions */}
            {(recipe.uncertainDetails?.length > 0 || recipe.clarificationQuestions?.length > 0) && (
              <div className="grid gap-4 sm:grid-cols-2">
                {recipe.uncertainDetails?.length > 0 && (
                  <section className="rounded-3xl border border-[#E8CEB8] bg-[#FDF1E8] p-5">
                    <div className="flex items-center gap-2 text-[#C66B45]">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <h3 className="font-display text-lg font-bold text-[#51372C]">
                        Uncertain Details
                      </h3>
                    </div>
                    <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#51372C]">
                      {recipe.uncertainDetails.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C66B45]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {recipe.clarificationQuestions?.length > 0 && (
                  <section className="rounded-3xl border border-[#C9D3BF] bg-[#F3F6EF] p-5">
                    <div className="flex items-center gap-2 text-[#5F6C54]">
                      <HelpCircle className="h-4 w-4 shrink-0" />
                      <h3 className="font-display text-lg font-bold text-[#51372C]">
                        Clarification Questions
                      </h3>
                    </div>
                    <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#51372C]">
                      {recipe.clarificationQuestions.map((q, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#78866B]" />
                          <span>{q}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </div>
            )}

            {/* Original Transcript & Stored Audio */}
            {(recipe.originalTranscript || recipe.audioUrl) && (
              <section className="overflow-hidden rounded-3xl border border-[#E8CEB8] bg-[#FCF3E6]">
                <button
                  type="button"
                  onClick={() => setTranscriptOpen((prev) => !prev)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition hover:bg-[#F5E3D5]/50"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#51372C] text-[#FFF9F0]">
                      <FileAudio className="h-4 w-4" />
                    </span>
                    <div>
                      <h2 className="font-display text-lg font-bold text-[#51372C]">
                        Original Transcript
                      </h2>
                      <p className="text-xs text-[#765B4E]">
                        {recipe.transcriptLanguage}
                        {recipe.audioFileName ? ' · Includes audio recording' : ''}
                      </p>
                    </div>
                  </div>
                  {transcriptOpen ? (
                    <ChevronUp className="h-5 w-5 text-[#765B4E]" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-[#765B4E]" />
                  )}
                </button>

                {transcriptOpen && (
                  <div className="space-y-4 border-t border-[#E8CEB8] px-6 py-5">
                    {recipe.audioUrl && (
                      <div className="rounded-2xl border border-[#E8CEB8] bg-[#FFFDF9] p-3">
                        <audio controls src={recipe.audioUrl} className="w-full h-10" preload="metadata">
                          Your browser does not support audio playback.
                        </audio>
                      </div>
                    )}
                    {recipe.originalTranscript && (
                      <blockquote className="rounded-2xl border border-[#E8CEB8] bg-[#FFFDF9] p-4 text-sm italic leading-relaxed text-[#51372C]">
                        “{recipe.originalTranscript}”
                      </blockquote>
                    )}
                  </div>
                )}
              </section>
            )}
          </div>
        </div>
      </div>

      {/* Full-screen Cooking Mode Overlay */}
      {showCookingMode && (
        <CookingMode recipe={recipe} onClose={() => setShowCookingMode(false)} />
      )}

      {/* Edit Recipe Modal */}
      {showEditor && (
        <RecipeEditorModal
          recipe={recipe}
          onSave={handleSaveEdit}
          onClose={() => setShowEditor(false)}
        />
      )}
    </div>
  );
}
