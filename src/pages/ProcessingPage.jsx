import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  BookmarkCheck,
  ChefHat,
  HelpCircle,
  Loader2,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useRecipes } from '../context/RecipeContext';
import { generateRecipeFromTranscript, getAudioStreamUrl } from '../services/api';
import { resolveDisplayImageUrl } from '../utils/recipeAdapter';
import { PROCESSING_STAGES } from '../services/recipeProcessor';
import ProgressSteps from '../components/ProgressSteps';

export default function ProcessingPage() {
  const navigate = useNavigate();
  const { pendingWorkflow, createRecipe, clearPendingWorkflow } = useRecipes();

  const [status, setStatus] = useState(pendingWorkflow?.transcript ? 'generating' : 'missing');
  const [activeIndex, setActiveIndex] = useState(0);
  const [error, setError] = useState('');
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const startedRef = useRef(false);

  const runExtraction = useCallback(async () => {
    if (!pendingWorkflow?.transcript) {
      setStatus('missing');
      return;
    }

    setStatus('generating');
    setError('');
    setActiveIndex(0);

    // Gently advance visual indicator while real Groq extraction runs
    const stageTimer = setInterval(() => {
      setActiveIndex((prev) => (prev < PROCESSING_STAGES.length - 2 ? prev + 1 : prev));
    }, 850);

    try {
      const result = await generateRecipeFromTranscript({
        transcript: pendingWorkflow.transcript,
        contributorName: pendingWorkflow.contributorName,
        recipeName: pendingWorkflow.recipeName,
        language: pendingWorkflow.language,
        audioFileName: pendingWorkflow.audioFileName || null,
      });

      clearInterval(stageTimer);
      setActiveIndex(PROCESSING_STAGES.length - 1);
      setDraft({
        recipeName: result.recipeName || '',
        contributorName: result.contributorName || pendingWorkflow.contributorName || '',
        originalTranscript: result.originalTranscript || pendingWorkflow.transcript,
        transcriptLanguage: result.transcriptLanguage || pendingWorkflow.language || 'English',
        ingredients: (result.ingredients || []).map((i) => ({
          name: i.name || '',
          quantity: i.quantity || '',
          notes: i.notes || '',
        })),
        instructions: (result.instructions || []).map((s, idx) => ({
          step: s.step || idx + 1,
          description: s.description || '',
        })),
        preparationTime: result.preparationTime ?? '',
        cookingTime: result.cookingTime ?? '',
        servings: result.servings ?? '',
        familyTips: [...(result.familyTips || [])],
        uncertainDetails: [...(result.uncertainDetails || [])],
        clarificationQuestions: [...(result.clarificationQuestions || [])],
        image: result.image ?? null,
        audioFileName: result.audioFileName || pendingWorkflow.audioFileName || null,
      });
      setStatus('review');
    } catch (err) {
      clearInterval(stageTimer);
      setError(
        err.message ||
          'Groq could not generate a structured recipe right now. Please try again.'
      );
      setStatus('error');
    }
  }, [pendingWorkflow]);

  useEffect(() => {
    if (!pendingWorkflow?.transcript) {
      setStatus('missing');
      return;
    }
    if (startedRef.current) return;
    startedRef.current = true;
    runExtraction();
  }, [pendingWorkflow, runExtraction]);

  const handleIngredientChange = (index, field, value) => {
    setDraft((prev) => ({
      ...prev,
      ingredients: prev.ingredients.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  const handleInstructionChange = (index, value) => {
    setDraft((prev) => ({
      ...prev,
      instructions: prev.instructions.map((s, idx) =>
        idx === index ? { ...s, description: value } : s
      ),
    }));
  };

  const handleTipChange = (index, value) => {
    setDraft((prev) => ({
      ...prev,
      familyTips: prev.familyTips.map((t, idx) => (idx === index ? value : t)),
    }));
  };

  const handleSaveRecipe = async (e) => {
    e.preventDefault();
    if (!draft || saving) return;

    if (!draft.recipeName.trim()) {
      setSaveError('Please give this recipe a name before saving.');
      return;
    }

    setSaveError('');
    setSaving(true);
    try {
      const saved = await createRecipe(draft);
      clearPendingWorkflow();
      navigate(`/recipe/${saved.recipeId}`, { replace: true });
    } catch (err) {
      setSaveError(
        err.message || 'Could not save the recipe to SQLite. Your edits are still here.'
      );
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full rounded-xl border border-[#E8CEB8] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#51372C] placeholder-[#9B8275] focus:border-[#C66B45] focus:outline-none focus:ring-2 focus:ring-[#C66B45]/20';
  const labelClass = 'mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#765B4E]';

  // Missing transcript (e.g., direct visit to /processing)
  if (status === 'missing') {
    return (
      <div className="paper-surface flex min-h-[calc(100vh-74px)] items-center justify-center px-4 py-16">
        <div className="max-w-md rounded-[2rem] border border-[#E8CEB8] bg-[#FFFDF9] p-9 text-center shadow-sm">
          <ChefHat className="mx-auto h-10 w-10 text-[#C66B45]" />
          <h1 className="font-display mt-4 text-2xl font-bold text-[#51372C]">
            Start with a recording first
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#765B4E]">
            Record or upload a family recipe and transcribe it with Groq before generating the
            structured recipe card.
          </p>
          <Link
            to="/record"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#C66B45] px-6 py-3 text-sm font-semibold text-[#FFF9F0] transition hover:bg-[#A95432]"
          >
            Go to Record Page
          </Link>
        </div>
      </div>
    );
  }

  // Generating / Error State
  if (status === 'generating' || status === 'error') {
    const progressPercent =
      status === 'error'
        ? 0
        : Math.min(92, Math.round(((activeIndex + 0.6) / PROCESSING_STAGES.length) * 100));

    return (
      <div className="paper-surface flex min-h-[calc(100vh-74px)] items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-2xl rounded-[2.25rem] border border-[#E8CEB8] bg-[#FFFDF9] p-6 shadow-[0_22px_50px_-18px_rgba(81,55,44,0.2)] sm:p-10 animate-fade-rise">
          <div className="text-center">
            <div className="relative mx-auto flex h-20 w-20 items-center justify-center">
              {status === 'generating' && (
                <span className="animate-record-ring absolute inset-0 rounded-full bg-[#C66B45]/25" />
              )}
              <div
                className={`relative flex h-16 w-16 items-center justify-center rounded-2xl shadow-md ${
                  status === 'error'
                    ? 'bg-[#B84532] text-[#FFF9F0]'
                    : 'bg-[#C66B45] text-[#FFF9F0]'
                }`}
              >
                {status === 'error' ? (
                  <AlertCircle className="h-8 w-8" />
                ) : (
                  <ChefHat className="h-8 w-8" />
                )}
              </div>
            </div>

            <p className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#F5E3D5] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C66B45]">
              <Sparkles className="h-3.5 w-3.5" />
              {status === 'error' ? 'Extraction Failed' : 'Groq AI Recipe Archivist'}
            </p>

            <h1 className="font-display mt-3 text-2xl font-bold text-[#51372C] sm:text-3xl">
              {status === 'error'
                ? 'Could not structure this recipe'
                : `Structuring ${pendingWorkflow?.recipeName || 'your family recipe'}`}
            </h1>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#765B4E]">
              {status === 'error'
                ? error
                : `Carefully reading ${pendingWorkflow?.contributorName || 'your family member'}'s transcript without inventing unstated quantities.`}
            </p>
          </div>

          {status === 'generating' ? (
            <>
              <div className="mt-7">
                <div className="mb-2 flex items-center justify-between text-xs font-semibold">
                  <span className="text-[#765B4E]">
                    Stage {activeIndex + 1} of {PROCESSING_STAGES.length}
                  </span>
                  <span className="text-[#C66B45]">{progressPercent}%</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F5E3D5]">
                  <div
                    className="progress-shimmer h-full rounded-full transition-all duration-700"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
              <div className="mt-7">
                <ProgressSteps stages={PROCESSING_STAGES} activeIndex={activeIndex} />
              </div>
            </>
          ) : (
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={runExtraction}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#C66B45] px-6 py-3 text-sm font-semibold text-[#FFF9F0] transition hover:bg-[#A95432]"
              >
                <RotateCcw className="h-4 w-4" />
                Retry Recipe Generation
              </button>
              <Link
                to="/record"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#E8CEB8] bg-[#FFFDF9] px-6 py-3 text-sm font-semibold text-[#51372C] transition hover:bg-[#F5E3D5]"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Transcript
              </Link>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Review, Edit & Save Draft (Step 5 & 6)
  const audioPlaybackUrl =
    pendingWorkflow?.audioUrl ||
    (draft?.audioFileName ? getAudioStreamUrl(draft.audioFileName) : null);
  const previewImageUrl = resolveDisplayImageUrl(draft?.image);

  return (
    <div className="paper-surface min-h-[calc(100vh-74px)] pb-24 pt-10">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full bg-[#E8EDE3] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#5F6C54]">
              <Sparkles className="h-3.5 w-3.5" />
              Ready to Review &amp; Save
            </p>
            <h1 className="font-display mt-3 text-3xl font-bold text-[#51372C] sm:text-4xl">
              Review Your Extracted Recipe
            </h1>
            <p className="mt-1.5 text-sm text-[#765B4E]">
              Edit any field below before saving permanently to SQLite. Nothing is saved until
              you confirm.
            </p>
          </div>
          <Link
            to="/record"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#765B4E] hover:text-[#C66B45]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Recording
          </Link>
        </div>

        {/* Uncertain Details & Clarification Questions */}
        {(draft.uncertainDetails?.length > 0 || draft.clarificationQuestions?.length > 0) && (
          <div className="mt-7 grid gap-4 md:grid-cols-2">
            {draft.uncertainDetails?.length > 0 && (
              <div className="rounded-3xl border border-[#E8CEB8] bg-[#FDF1E8] p-5">
                <div className="flex items-center gap-2 text-[#C66B45]">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <h2 className="font-display text-lg font-bold text-[#51372C]">
                    Uncertain Details Flagged
                  </h2>
                </div>
                <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#51372C]">
                  {draft.uncertainDetails.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C66B45]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {draft.clarificationQuestions?.length > 0 && (
              <div className="rounded-3xl border border-[#C9D3BF] bg-[#F3F6EF] p-5">
                <div className="flex items-center gap-2 text-[#5F6C54]">
                  <HelpCircle className="h-4 w-4 shrink-0" />
                  <h2 className="font-display text-lg font-bold text-[#51372C]">
                    Questions to Ask Next Time
                  </h2>
                </div>
                <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#51372C]">
                  {draft.clarificationQuestions.map((q, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#78866B]" />
                      <span>{q}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Editable Draft Form */}
        <form
          onSubmit={handleSaveRecipe}
          className="mt-7 space-y-7 rounded-[2rem] border border-[#E8CEB8] bg-[#FFFDF9] p-6 shadow-[0_18px_40px_-18px_rgba(81,55,44,0.16)] sm:p-9"
        >
          {saveError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-[#E5B8AC] bg-[#FDF2EE] px-4 py-3 text-sm text-[#8C3D20]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{saveError}</span>
            </div>
          )}

          {/* Matched Cover Image Preview */}
          <div className="overflow-hidden rounded-2xl border border-[#E8CEB8] bg-[#FCF3E6]">
            {previewImageUrl ? (
              <div className="grid sm:grid-cols-12 items-center">
                <div className="aspect-[16/10] sm:aspect-[4/3] sm:col-span-5 overflow-hidden bg-[#F5E3D5]">
                  <img
                    src={previewImageUrl}
                    alt={draft.recipeName || 'Recipe cover'}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-5 sm:col-span-7">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#78866B]">
                    Matched Cover Photo
                  </p>
                  <p className="font-display mt-1 text-lg font-bold text-[#51372C]">
                    {draft.recipeName || 'Your Recipe'}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#765B4E]">
                    Selected to match the dish title and ingredients. This exact image will be
                    saved with your recipe so it stays consistent everywhere in your cookbook.
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-4 p-5">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#F5E3D5] text-[#C66B45]">
                  <ChefHat className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#78866B]">
                    Default Cookbook Cover
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#765B4E]">
                    No sufficiently accurate dish photo was found, so a clean cookbook
                    placeholder will be used instead of an unrelated photo.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Core Info */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className={labelClass} htmlFor="draft-name">
                Recipe Name
              </label>
              <input
                id="draft-name"
                required
                value={draft.recipeName}
                onChange={(e) => setDraft({ ...draft, recipeName: e.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="draft-contributor">
                Contributor Name
              </label>
              <input
                id="draft-contributor"
                value={draft.contributorName}
                onChange={(e) => setDraft({ ...draft, contributorName: e.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="draft-lang">
                Transcript Language
              </label>
              <select
                id="draft-lang"
                value={draft.transcriptLanguage}
                onChange={(e) => setDraft({ ...draft, transcriptLanguage: e.target.value })}
                className={inputClass}
              >
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
                <option value="Tamil">Tamil</option>
              </select>
            </div>

            <div className="grid grid-cols-3 gap-3 sm:col-span-2">
              <div>
                <label className={labelClass} htmlFor="draft-prep">
                  Prep Time
                </label>
                <input
                  id="draft-prep"
                  value={draft.preparationTime}
                  onChange={(e) => setDraft({ ...draft, preparationTime: e.target.value })}
                  placeholder="Not stated"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="draft-cook">
                  Cook Time
                </label>
                <input
                  id="draft-cook"
                  value={draft.cookingTime}
                  onChange={(e) => setDraft({ ...draft, cookingTime: e.target.value })}
                  placeholder="Not stated"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="draft-servings">
                  Servings
                </label>
                <input
                  id="draft-servings"
                  value={draft.servings}
                  onChange={(e) => setDraft({ ...draft, servings: e.target.value })}
                  placeholder="Not stated"
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* Ingredients */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#51372C]">Ingredients</h2>
              <button
                type="button"
                onClick={() =>
                  setDraft((prev) => ({
                    ...prev,
                    ingredients: [...prev.ingredients, { name: '', quantity: '', notes: '' }],
                  }))
                }
                className="inline-flex items-center gap-1 rounded-full bg-[#F5E3D5] px-3 py-1.5 text-xs font-semibold text-[#51372C] hover:bg-[#E8CEB8]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Ingredient
              </button>
            </div>
            <div className="space-y-2.5">
              {draft.ingredients.map((ing, idx) => (
                <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                  <input
                    value={ing.quantity}
                    onChange={(e) => handleIngredientChange(idx, 'quantity', e.target.value)}
                    placeholder="Quantity / cue"
                    className={`${inputClass} sm:col-span-3`}
                  />
                  <input
                    value={ing.name}
                    onChange={(e) => handleIngredientChange(idx, 'name', e.target.value)}
                    placeholder="Ingredient"
                    className={`${inputClass} sm:col-span-5`}
                  />
                  <input
                    value={ing.notes}
                    onChange={(e) => handleIngredientChange(idx, 'notes', e.target.value)}
                    placeholder="Notes"
                    className={`${inputClass} sm:col-span-3`}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        ingredients: prev.ingredients.filter((_, i) => i !== idx),
                      }))
                    }
                    aria-label="Remove ingredient"
                    className="inline-flex h-10 w-full items-center justify-center rounded-xl border border-[#E8CEB8] bg-[#FFFDF9] text-[#765B4E] hover:border-[#B84532] hover:text-[#B84532] sm:col-span-1"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Instructions */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#51372C]">Instructions</h2>
              <button
                type="button"
                onClick={() =>
                  setDraft((prev) => ({
                    ...prev,
                    instructions: [
                      ...prev.instructions,
                      { step: prev.instructions.length + 1, description: '' },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1 rounded-full bg-[#F5E3D5] px-3 py-1.5 text-xs font-semibold text-[#51372C] hover:bg-[#E8CEB8]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Step
              </button>
            </div>
            <div className="space-y-3">
              {draft.instructions.map((s, idx) => (
                <div key={idx} className="flex items-start gap-2.5">
                  <span className="mt-2.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#C66B45] text-xs font-bold text-[#FFF9F0]">
                    {idx + 1}
                  </span>
                  <textarea
                    rows={2}
                    value={s.description}
                    onChange={(e) => handleInstructionChange(idx, e.target.value)}
                    placeholder="Cooking step…"
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        instructions: prev.instructions.filter((_, i) => i !== idx),
                      }))
                    }
                    aria-label="Remove step"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E8CEB8] bg-[#FFFDF9] text-[#765B4E] hover:border-[#B84532] hover:text-[#B84532]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Family Tips */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#51372C]">Family Tips</h2>
              <button
                type="button"
                onClick={() =>
                  setDraft((prev) => ({ ...prev, familyTips: [...prev.familyTips, ''] }))
                }
                className="inline-flex items-center gap-1 rounded-full bg-[#F5E3D5] px-3 py-1.5 text-xs font-semibold text-[#51372C] hover:bg-[#E8CEB8]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Tip
              </button>
            </div>
            <div className="space-y-2">
              {draft.familyTips.map((tip, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    value={tip}
                    onChange={(e) => handleTipChange(idx, e.target.value)}
                    placeholder="Special family tip…"
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        familyTips: prev.familyTips.filter((_, i) => i !== idx),
                      }))
                    }
                    aria-label="Remove tip"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E8CEB8] bg-[#FFFDF9] text-[#765B4E] hover:border-[#B84532] hover:text-[#B84532]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Original Transcript + Audio */}
          <div className="rounded-2xl border border-[#E8CEB8] bg-[#FCF3E6] p-5 space-y-3">
            <h3 className="font-display text-lg font-bold text-[#51372C]">Original Transcript</h3>
            {audioPlaybackUrl && (
              <audio controls src={audioPlaybackUrl} className="w-full h-10" preload="metadata" />
            )}
            <blockquote className="rounded-xl border border-[#E8CEB8] bg-[#FFFDF9] p-4 text-sm italic leading-relaxed text-[#51372C]">
              “{draft.originalTranscript}”
            </blockquote>
          </div>

          {/* Save Row */}
          <div className="flex flex-col-reverse items-center justify-between gap-3 border-t border-[#F5E3D5] pt-6 sm:flex-row">
            <button
              type="button"
              disabled={saving}
              onClick={runExtraction}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#E8CEB8] bg-[#FFFDF9] px-5 py-3 text-sm font-semibold text-[#51372C] transition hover:bg-[#F5E3D5] sm:w-auto"
            >
              <RotateCcw className="h-4 w-4" />
              Regenerate with Groq
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#C66B45] px-8 py-3.5 text-sm font-semibold text-[#FFF9F0] shadow-[0_12px_24px_-8px_rgba(198,107,69,0.65)] transition hover:bg-[#A95432] disabled:opacity-60 sm:w-auto"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <BookmarkCheck className="h-4 w-4" />
              )}
              {saving ? 'Saving to SQLite…' : 'Confirm & Save to Cookbook'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
