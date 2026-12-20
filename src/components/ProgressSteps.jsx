import { Check, Loader2 } from 'lucide-react';

export default function ProgressSteps({ stages, activeIndex, isComplete = false }) {
  return (
    <ol className="space-y-3" aria-label="Recipe processing stages">
      {stages.map((stage, index) => {
        const done = isComplete || index < activeIndex;
        const active = !isComplete && index === activeIndex;

        return (
          <li
            key={stage.id}
            className={`flex items-start gap-4 rounded-2xl border px-4 py-3.5 transition-all duration-300 ${
              active
                ? 'border-[#C66B45]/50 bg-[#FDF1E8] shadow-[0_8px_20px_-12px_rgba(198,107,69,0.45)]'
                : done
                ? 'border-[#D4DFCA] bg-[#F3F6EF]'
                : 'border-[#E8CEB8]/70 bg-[#FFFDF9]/75 opacity-70'
            }`}
          >
            {/* Status Circle */}
            <div
              className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                done
                  ? 'bg-[#78866B] text-[#FFF9F0]'
                  : active
                  ? 'bg-[#C66B45] text-[#FFF9F0]'
                  : 'bg-[#F5E3D5] text-[#765B4E]'
              }`}
            >
              {done ? (
                <Check className="h-4 w-4 stroke-[2.6]" />
              ) : active ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <span>{index + 1}</span>
              )}
            </div>

            {/* Label */}
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p
                  className={`text-sm font-semibold ${
                    done
                      ? 'text-[#4C5842]'
                      : active
                      ? 'text-[#51372C]'
                      : 'text-[#765B4E]'
                  }`}
                >
                  {stage.title}
                </p>
                {done && (
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5F6C54]">
                    Done
                  </span>
                )}
                {active && (
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#C66B45]">
                    Working…
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-[#765B4E]">
                {stage.description}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
