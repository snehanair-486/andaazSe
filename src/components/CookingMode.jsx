import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Lightbulb,
  ListChecks,
  X,
} from 'lucide-react';

export default function CookingMode({ recipe, onClose }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [showIngredients, setShowIngredients] = useState(false);
  const [checkedItems, setCheckedItems] = useState({});

  const steps = recipe.steps || [];
  const totalSteps = steps.length;
  const currentStep = steps[stepIndex];
  const progressPercent = totalSteps > 0 ? ((stepIndex + 1) / totalSteps) * 100 : 0;

  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && stepIndex < totalSteps - 1) {
        setStepIndex((prev) => prev + 1);
      }
      if (e.key === 'ArrowLeft' && stepIndex > 0) {
        setStepIndex((prev) => prev - 1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose, stepIndex, totalSteps]);

  const toggleIngredient = (idx) => {
    setCheckedItems((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  if (!currentStep) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#FFF9F0] text-[#51372C]"
      role="dialog"
      aria-modal="true"
      aria-label={`Cooking Mode: ${recipe.title}`}
    >
      {/* Top Bar */}
      <div className="border-b border-[#E8CEB8] bg-[#FCF3E6]/90 px-4 py-4 sm:px-8">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C66B45]">
              Cooking Mode
            </p>
            <h2 className="font-display truncate text-xl font-bold text-[#51372C] sm:text-2xl">
              {recipe.title}
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowIngredients((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition sm:px-4 ${
                showIngredients
                  ? 'border-[#78866B] bg-[#78866B] text-[#FFF9F0]'
                  : 'border-[#E8CEB8] bg-[#FFFDF9] text-[#51372C] hover:bg-[#F5E3D5]'
              }`}
            >
              <ListChecks className="h-4 w-4" />
              <span className="hidden sm:inline">Ingredients</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Exit cooking mode"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E8CEB8] bg-[#FFFDF9] text-[#51372C] transition hover:bg-[#F5E3D5]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Progress Track */}
        <div className="mx-auto mt-4 max-w-5xl">
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#F5E3D5]">
            <div
              className="h-full rounded-full bg-[#C66B45] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative flex flex-1 overflow-hidden">
        <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center overflow-y-auto px-5 py-8 sm:px-10">
          <div key={stepIndex} className="animate-fade-rise">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center rounded-full bg-[#51372C] px-4 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#FFF9F0]">
                Step {stepIndex + 1} of {totalSteps}
              </span>
              {currentStep.duration && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8EDE3] px-3.5 py-1 text-xs font-semibold text-[#5F6C54]">
                  <Clock className="h-3.5 w-3.5" />
                  {currentStep.duration}
                </span>
              )}
            </div>

            <h3 className="font-display mt-5 text-2xl font-bold leading-snug text-[#51372C] sm:text-4xl">
              {currentStep.title}
            </h3>

            <p className="mt-6 text-lg leading-relaxed text-[#51372C]/92 sm:text-2xl sm:leading-[1.6]">
              {currentStep.instruction}
            </p>

            {currentStep.tip && (
              <div className="mt-8 flex items-start gap-3 rounded-2xl border border-[#E8CEB8] bg-[#F5E3D5]/65 p-5">
                <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-[#C66B45]" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#C66B45]">
                    {recipe.sharedBy}'s Tip
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#51372C] sm:text-base">
                    {currentStep.tip}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Ingredients Side Drawer */}
        {showIngredients && (
          <aside className="absolute inset-y-0 right-0 z-20 w-full max-w-xs overflow-y-auto border-l border-[#E8CEB8] bg-[#FCF3E6] p-5 shadow-2xl sm:max-w-sm animate-fade-rise">
            <div className="flex items-center justify-between border-b border-[#E8CEB8] pb-3">
              <h4 className="font-display text-lg font-bold text-[#51372C]">Ingredients</h4>
              <button
                type="button"
                onClick={() => setShowIngredients(false)}
                className="rounded-full p-1 text-[#765B4E] hover:bg-[#F5E3D5]"
                aria-label="Close ingredients drawer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ul className="mt-4 space-y-2.5">
              {(recipe.ingredients || []).map((ing, idx) => {
                const checked = Boolean(checkedItems[idx]);
                return (
                  <li key={idx}>
                    <button
                      type="button"
                      onClick={() => toggleIngredient(idx)}
                      className={`flex w-full items-start gap-2.5 rounded-xl border p-3 text-left transition ${
                        checked
                          ? 'border-[#C9D3BF] bg-[#E8EDE3]/80 opacity-70 line-through'
                          : 'border-[#E8CEB8] bg-[#FFFDF9] hover:border-[#C66B45]/50'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          checked
                            ? 'border-[#78866B] bg-[#78866B] text-[#FFF9F0]'
                            : 'border-[#C9B09A]'
                        }`}
                      >
                        {checked && <CheckCircle2 className="h-3.5 w-3.5" />}
                      </span>
                      <span className="text-sm leading-snug">
                        {ing.quantity && (
                          <strong className="text-[#51372C]">{ing.quantity} </strong>
                        )}
                        <span className="text-[#765B4E]">{ing.name || ing.item}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>
        )}
      </div>

      {/* Bottom Step Controls */}
      <div className="border-t border-[#E8CEB8] bg-[#FCF3E6]/90 px-4 py-4 sm:px-8">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4">
          <button
            type="button"
            disabled={stepIndex === 0}
            onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
            className="inline-flex items-center gap-2 rounded-full border border-[#E8CEB8] bg-[#FFFDF9] px-5 py-3 text-sm font-semibold text-[#51372C] transition hover:bg-[#F5E3D5] disabled:cursor-not-allowed disabled:opacity-40 sm:px-7"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </button>

          <p className="hidden text-xs text-[#765B4E] sm:block">
            Use ← / → arrow keys to move between steps
          </p>

          {stepIndex < totalSteps - 1 ? (
            <button
              type="button"
              onClick={() => setStepIndex((prev) => Math.min(totalSteps - 1, prev + 1))}
              className="inline-flex items-center gap-2 rounded-full bg-[#C66B45] px-6 py-3 text-sm font-semibold text-[#FFF9F0] shadow-sm transition hover:bg-[#A95432] sm:px-8"
            >
              Next Step
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-2 rounded-full bg-[#78866B] px-6 py-3 text-sm font-semibold text-[#FFF9F0] shadow-sm transition hover:bg-[#5F6C54] sm:px-8"
            >
              <CheckCircle2 className="h-4 w-4" />
              Finish Cooking
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
