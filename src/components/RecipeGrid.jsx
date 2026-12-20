import RecipeCard from './RecipeCard';

export default function RecipeGrid({
  recipes,
  showCookbookActions = false,
  onEdit,
  onRemove,
  emptyState = null,
}) {
  if (!recipes || recipes.length === 0) {
    return emptyState;
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {recipes.map((recipe) => (
        <RecipeCard
          key={recipe.id}
          recipe={recipe}
          showCookbookActions={showCookbookActions}
          onEdit={onEdit}
          onRemove={onRemove}
        />
      ))}
    </div>
  );
}
