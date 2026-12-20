import { useEffect, useState } from 'react';
import { AlertCircle, Loader2, Plus, Trash2, X } from 'lucide-react';

export default function RecipeEditorModal({ recipe, onSave, onClose }) {
  const [recipeName, setRecipeName] = useState(recipe.recipeName || recipe.title || '');
  const [contributorName, setContributorName] = useState(
    recipe.contributorName || recipe.sharedBy || ''
  );
  const [transcriptLanguage, setTranscriptLanguage] = useState(
    recipe.transcriptLanguage || recipe.language || 'English'
  );
  const [preparationTime, setPreparationTime] = useState(recipe.preparationTime || '');
  const [cookingTime, setCookingTime] = useState(recipe.cookingTime || '');
  const [servings, setServings] = useState(
    recipe.servings !== null && recipe.servings !== undefined ? String(recipe.servings) : ''
  );
  const [ingredients, setIngredients] = useState(
    (recipe.ingredients || []).map((item) => ({
      name: item.name || item.item || '',
      quantity: item.quantity || '',
      notes: item.notes || item.originalCue || '',
    }))
  );
  const [instructions, setInstructions] = useState(
    (recipe.instructions || []).map((step, idx) => ({
      step: step.step || idx + 1,
      description: step.description || step.instruction || '',
    }))
  );
  const [familyTips, setFamilyTips] = useState([...(recipe.familyTips || [])]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape' && !saving) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose, saving]);

  const handleIngredientChange = (index, field, value) => {
    setIngredients((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  };

  const handleInstructionChange = (index, value) => {
    setInstructions((prev) =>
      prev.map((step, idx) => (idx === index ? { ...step, description: value } : step))
    );
  };

  const handleTipChange = (index, value) => {
    setFamilyTips((prev) => prev.map((tip, idx) => (idx === index ? value : tip)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    if (!recipeName.trim()) {
      setError('Recipe name is required.');
      return;
    }

    setError('');
    setSaving(true);
    try {
      await onSave({
        recipeName: recipeName.trim(),
        subtitle: recipe.subtitle || undefined,
        category: recipe.category || undefined,
        image: recipe.rawImage !== undefined ? recipe.rawImage : (recipe.image ?? null),
        contributorName: contributorName.trim() || 'Family Storyteller',
        relation: recipe.relation || undefined,
        region: recipe.region || undefined,
        storyNote: recipe.storyNote || undefined,
        transcriptLanguage,
        originalTranscript: recipe.originalTranscript || '',
        preparationTime: preparationTime.trim() || null,
        cookingTime: cookingTime.trim() || null,
        servings: servings.trim() || null,
        ingredients: ingredients.filter((i) => i.name.trim() || i.quantity.trim()),
        instructions: instructions
          .filter((s) => s.description.trim())
          .map((s, idx) => ({ step: idx + 1, description: s.description.trim() })),
        familyTips: familyTips.filter((t) => t.trim()),
        uncertainDetails: recipe.uncertainDetails || [],
        clarificationQuestions: recipe.clarificationQuestions || [],
        audioFileName: recipe.audioFileName || null,
      });
      onClose();
    } catch (err) {
      // Keep modal open so unsaved user edits are never lost on API failure
      setError(err.message || 'Could not save changes. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full rounded-xl border border-[#E8CEB8] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#51372C] placeholder-[#9B8275] focus:border-[#C66B45] focus:outline-none focus:ring-2 focus:ring-[#C66B45]/20';
  const labelClass = 'mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#765B4E]';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#3A251D]/55 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Edit Recipe"
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-[#E8CEB8] bg-[#FFF9F0] shadow-2xl animate-fade-rise">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E8CEB8] bg-[#FCF3E6] px-6 py-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C66B45]">
              Edit Heirloom Card
            </p>
            <h2 className="font-display text-xl font-bold text-[#51372C]">
              Refine {recipe.recipeName || recipe.title}
            </h2>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            aria-label="Close editor"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E8CEB8] bg-[#FFFDF9] text-[#51372C] transition hover:bg-[#F5E3D5] disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-[#E5B8AC] bg-[#FDF2EE] px-4 py-3 text-sm text-[#8C3D20]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Core details */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className={labelClass} htmlFor="edit-title">
                Recipe Name
              </label>
              <input
                id="edit-title"
                required
                value={recipeName}
                onChange={(e) => setRecipeName(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="edit-contributor">
                Contributor Name
              </label>
              <input
                id="edit-contributor"
                value={contributorName}
                onChange={(e) => setContributorName(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="edit-language">
                Transcript Language
              </label>
              <select
                id="edit-language"
                value={transcriptLanguage}
                onChange={(e) => setTranscriptLanguage(e.target.value)}
                className={inputClass}
              >
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
                <option value="Tamil">Tamil</option>
              </select>
            </div>

            <div className="grid grid-cols-3 gap-3 sm:col-span-2">
              <div>
                <label className={labelClass} htmlFor="edit-prep">
                  Prep Time
                </label>
                <input
                  id="edit-prep"
                  value={preparationTime}
                  onChange={(e) => setPreparationTime(e.target.value)}
                  placeholder="e.g., 15 min"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="edit-cook">
                  Cook Time
                </label>
                <input
                  id="edit-cook"
                  value={cookingTime}
                  onChange={(e) => setCookingTime(e.target.value)}
                  placeholder="e.g., 40 min"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="edit-servings">
                  Servings
                </label>
                <input
                  id="edit-servings"
                  value={servings}
                  onChange={(e) => setServings(e.target.value)}
                  placeholder="e.g., 4"
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* Ingredients */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#51372C]">Ingredients</h3>
              <button
                type="button"
                onClick={() =>
                  setIngredients((prev) => [...prev, { quantity: '', name: '', notes: '' }])
                }
                className="inline-flex items-center gap-1 rounded-full bg-[#F5E3D5] px-3 py-1.5 text-xs font-semibold text-[#51372C] transition hover:bg-[#E8CEB8]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Ingredient
              </button>
            </div>
            <div className="space-y-2.5">
              {ingredients.map((ing, idx) => (
                <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                  <input
                    value={ing.quantity}
                    onChange={(e) => handleIngredientChange(idx, 'quantity', e.target.value)}
                    placeholder="Qty (e.g. 2 cups)"
                    className={`${inputClass} sm:col-span-3`}
                  />
                  <input
                    value={ing.name}
                    onChange={(e) => handleIngredientChange(idx, 'name', e.target.value)}
                    placeholder="Ingredient name"
                    className={`${inputClass} sm:col-span-5`}
                  />
                  <input
                    value={ing.notes}
                    onChange={(e) => handleIngredientChange(idx, 'notes', e.target.value)}
                    placeholder="Notes (optional)"
                    className={`${inputClass} sm:col-span-3`}
                  />
                  <button
                    type="button"
                    onClick={() => setIngredients((prev) => prev.filter((_, i) => i !== idx))}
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
              <h3 className="font-display text-lg font-bold text-[#51372C]">Instructions</h3>
              <button
                type="button"
                onClick={() =>
                  setInstructions((prev) => [
                    ...prev,
                    { step: prev.length + 1, description: '' },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-full bg-[#F5E3D5] px-3 py-1.5 text-xs font-semibold text-[#51372C] transition hover:bg-[#E8CEB8]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Step
              </button>
            </div>
            <div className="space-y-3">
              {instructions.map((step, idx) => (
                <div key={idx} className="flex items-start gap-2.5">
                  <span className="mt-2.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#C66B45] text-xs font-bold text-[#FFF9F0]">
                    {idx + 1}
                  </span>
                  <textarea
                    rows={2}
                    value={step.description}
                    onChange={(e) => handleInstructionChange(idx, e.target.value)}
                    placeholder="Cooking step description…"
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() => setInstructions((prev) => prev.filter((_, i) => i !== idx))}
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
              <h3 className="font-display text-lg font-bold text-[#51372C]">Special Family Tips</h3>
              <button
                type="button"
                onClick={() => setFamilyTips((prev) => [...prev, ''])}
                className="inline-flex items-center gap-1 rounded-full bg-[#F5E3D5] px-3 py-1.5 text-xs font-semibold text-[#51372C] transition hover:bg-[#E8CEB8]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Tip
              </button>
            </div>
            <div className="space-y-2">
              {familyTips.map((tip, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    value={tip}
                    onChange={(e) => handleTipChange(idx, e.target.value)}
                    placeholder="A tip passed down in the family…"
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() => setFamilyTips((prev) => prev.filter((_, i) => i !== idx))}
                    aria-label="Remove tip"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E8CEB8] bg-[#FFFDF9] text-[#765B4E] hover:border-[#B84532] hover:text-[#B84532]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="sticky bottom-0 -mx-6 -mb-6 flex items-center justify-end gap-3 border-t border-[#E8CEB8] bg-[#FCF3E6] px-6 py-4">
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="rounded-full border border-[#E8CEB8] bg-[#FFFDF9] px-5 py-2.5 text-sm font-semibold text-[#51372C] transition hover:bg-[#F5E3D5] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-[#C66B45] px-6 py-2.5 text-sm font-semibold text-[#FFF9F0] shadow-sm transition hover:bg-[#A95432] disabled:opacity-60"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
