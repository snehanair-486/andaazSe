import { CheckCircle2, Info, X } from 'lucide-react';
import { useRecipes } from '../context/RecipeContext';

export default function ToastBanner() {
  const { toast, setToast } = useRecipes();

  if (!toast) return null;

  const isInfo = toast.tone === 'info';

  return (
    <div
      className="fixed bottom-5 right-5 z-50 max-w-sm animate-fade-rise"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-3 rounded-2xl border border-[#E8CEB8] bg-[#51372C] px-4 py-3 text-sm text-[#FFF9F0] shadow-[0_14px_30px_-10px_rgba(58,37,29,0.5)]">
        {isInfo ? (
          <Info className="h-4 w-4 shrink-0 text-[#F5E3D5]" />
        ) : (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#A8B899]" />
        )}
        <span className="flex-1 font-medium">{toast.message}</span>
        <button
          type="button"
          onClick={() => setToast(null)}
          aria-label="Dismiss notification"
          className="rounded-full p-0.5 text-[#F5E3D5]/80 transition hover:bg-[#FFF9F0]/10 hover:text-[#FFF9F0]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
