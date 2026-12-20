import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Globe, Pencil, Trash2, UtensilsCrossed, Volume2 } from 'lucide-react';

export default function RecipeCard({
  recipe,
  showCookbookActions = false,
  onEdit,
  onRemove,
}) {
  const [imgError, setImgError] = useState(false);
  const recipeId = recipe.recipeId || recipe.id;
  const recipeHref = `/recipe/${encodeURIComponent(recipeId)}`;
  const displayTitle = recipe.recipeName || recipe.title;
  const displayAuthor = recipe.contributorName || recipe.sharedBy || 'Family Storyteller';
  const displayLanguage = recipe.transcriptLanguage || recipe.language || 'English';
  const displayTime = recipe.cookingTime || recipe.cookTime || 'Flexible';
  const badgeText = recipe.category || `${(recipe.ingredients || []).length} ingredients`;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-[#E8CEB8]/80 bg-[#FFFDF9] shadow-[0_8px_24px_-12px_rgba(81,55,44,0.12)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_36px_-14px_rgba(81,55,44,0.18)]">
      {/* Image */}
      <Link to={recipeHref} className="relative block aspect-[4/3] overflow-hidden bg-[#F5E3D5]">
        {!imgError && recipe.image ? (
          <img
            src={recipe.image}
            alt={displayTitle}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div
            className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br ${
              recipe.fallbackGradient || 'from-[#C66B45] to-[#78866B]'
            } p-6 text-center text-[#FFF9F0]`}
          >
            <UtensilsCrossed className="h-10 w-10 opacity-90" />
            <span className="font-display mt-2 text-lg font-semibold">{displayTitle}</span>
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#3A251D]/45 to-transparent" />

        {/* Category or ingredient count pill */}
        <span className="absolute left-3.5 top-3.5 rounded-full bg-[#FFF9F0]/95 px-3 py-1 text-[11px] font-semibold tracking-wide text-[#51372C] shadow-sm backdrop-blur-sm">
          {badgeText}
        </span>

        {/* Audio indicator if a recording is stored on the backend */}
        {recipe.audioFileName && (
          <span
            title="Includes original audio recording"
            className="absolute right-3.5 top-3.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#C66B45] text-[#FFF9F0] shadow-sm"
          >
            <Volume2 className="h-3.5 w-3.5" />
          </span>
        )}

        {/* Language badge */}
        <span className="absolute bottom-3 left-3.5 inline-flex items-center gap-1 rounded-full bg-[#3A251D]/70 px-2.5 py-0.5 text-[11px] font-medium text-[#FFF9F0] backdrop-blur-sm">
          <Globe className="h-3 w-3" />
          {displayLanguage}
        </span>
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex-1">
          <Link to={recipeHref} className="block">
            <h3 className="font-display text-xl font-bold leading-snug text-[#51372C] transition-colors group-hover:text-[#C66B45]">
              {displayTitle}
            </h3>
          </Link>
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#765B4E]">
            {recipe.subtitle}
          </p>
        </div>

        {/* Attribution & time */}
        <div className="mt-4 flex items-center justify-between border-t border-[#F5E3D5] pt-3.5 text-xs text-[#765B4E]">
          <div className="min-w-0 truncate">
            <span className="font-semibold text-[#51372C]">{displayAuthor}</span>
            {recipe.region && <span className="text-[#78866B]"> · {recipe.region}</span>}
          </div>
          <span className="ml-2 inline-flex shrink-0 items-center gap-1 rounded-full bg-[#E8EDE3] px-2.5 py-1 font-semibold text-[#5F6C54]">
            <Clock className="h-3 w-3" />
            {displayTime === 'Not specified' ? 'Flexible' : displayTime}
          </span>
        </div>

        {/* Optional Cookbook Actions */}
        {showCookbookActions && (
          <div className="mt-3.5 flex items-center gap-2 pt-1">
            <Link
              to={recipeHref}
              className="flex-1 rounded-full bg-[#F5E3D5] px-3.5 py-2 text-center text-xs font-semibold text-[#51372C] transition hover:bg-[#E8CEB8]"
            >
              Open Recipe
            </Link>
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(recipe)}
                aria-label={`Edit ${displayTitle}`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E8CEB8] bg-[#FFF9F0] text-[#51372C] transition hover:border-[#C66B45] hover:text-[#C66B45]"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            )}
            {onRemove && (
              <button
                type="button"
                onClick={() => onRemove(recipe)}
                aria-label={`Delete ${displayTitle}`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E8CEB8] bg-[#FFF9F0] text-[#765B4E] transition hover:border-[#B84532] hover:bg-[#FDF0ED] hover:text-[#B84532]"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
