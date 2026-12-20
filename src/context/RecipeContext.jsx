import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  deleteRecipeInDb,
  fetchAllRecipes,
  fetchRecipeById,
  saveRecipeToDb,
  updateRecipeInDb,
} from '../services/api';
import { normalizeBackendRecipe, toBackendRecipePayload } from '../utils/recipeAdapter';

const RecipeContext = createContext(null);

export function RecipeProvider({ children }) {
  const [recipes, setRecipes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState('');

  // Ephemeral workflow state for /record -> /processing (never persisted to localStorage)
  const [pendingWorkflow, setPendingWorkflowState] = useState(null);

  // Floating toast notification state
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, tone = 'success') => {
    setToast({ id: Date.now(), message, tone });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const refreshRecipes = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setIsLoading(true);
    setApiError('');
    try {
      const data = await fetchAllRecipes();
      const normalized = Array.isArray(data) ? data.map(normalizeBackendRecipe) : [];
      setRecipes(normalized);
      return normalized;
    } catch (err) {
      setApiError(err.message || 'Unable to load recipes from the backend.');
      return [];
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshRecipes();
  }, [refreshRecipes]);

  const getRecipeById = useCallback(
    (id) => recipes.find((recipe) => recipe.recipeId === id || recipe.id === id) || null,
    [recipes]
  );

  const loadRecipeById = useCallback(async (id) => {
    const raw = await fetchRecipeById(id);
    const normalized = normalizeBackendRecipe(raw);
    setRecipes((prev) => {
      const exists = prev.some((r) => r.recipeId === normalized.recipeId);
      if (exists) {
        return prev.map((r) => (r.recipeId === normalized.recipeId ? normalized : r));
      }
      return [normalized, ...prev];
    });
    return normalized;
  }, []);

  const createRecipe = useCallback(
    async (formData) => {
      const payload = toBackendRecipePayload(formData);
      const savedRaw = await saveRecipeToDb(payload);
      const saved = normalizeBackendRecipe(savedRaw);
      setRecipes((prev) => [saved, ...prev.filter((r) => r.recipeId !== saved.recipeId)]);
      showToast(`"${saved.recipeName}" saved to your family cookbook.`);
      return saved;
    },
    [showToast]
  );

  const updateRecipe = useCallback(
    async (id, formData) => {
      const payload = toBackendRecipePayload(formData);
      const updatedRaw = await updateRecipeInDb(id, payload);
      const updated = normalizeBackendRecipe(updatedRaw);
      setRecipes((prev) =>
        prev.map((recipe) => (recipe.recipeId === id || recipe.id === id ? updated : recipe))
      );
      showToast('Recipe changes saved to database.');
      return updated;
    },
    [showToast]
  );

  const deleteRecipe = useCallback(
    async (id) => {
      await deleteRecipeInDb(id);
      setRecipes((prev) => prev.filter((recipe) => recipe.recipeId !== id && recipe.id !== id));
      showToast('Recipe deleted from your cookbook.', 'info');
    },
    [showToast]
  );

  const setPendingWorkflow = useCallback((payload) => {
    setPendingWorkflowState(payload);
  }, []);

  const clearPendingWorkflow = useCallback(() => {
    setPendingWorkflowState(null);
  }, []);

  // All recipes returned by SQLite are saved recipes
  const savedRecipes = recipes;
  const savedIds = useMemo(() => recipes.map((r) => r.recipeId || r.id), [recipes]);
  const isSaved = useCallback((id) => savedIds.includes(id), [savedIds]);

  const value = useMemo(
    () => ({
      recipes,
      savedRecipes,
      savedIds,
      isLoading,
      apiError,
      pendingWorkflow,
      toast,
      setToast,
      showToast,
      refreshRecipes,
      getRecipeById,
      loadRecipeById,
      createRecipe,
      updateRecipe,
      deleteRecipe,
      isSaved,
      setPendingWorkflow,
      clearPendingWorkflow,
    }),
    [
      recipes,
      savedRecipes,
      savedIds,
      isLoading,
      apiError,
      pendingWorkflow,
      toast,
      showToast,
      refreshRecipes,
      getRecipeById,
      loadRecipeById,
      createRecipe,
      updateRecipe,
      deleteRecipe,
      isSaved,
      setPendingWorkflow,
      clearPendingWorkflow,
    ]
  );

  return <RecipeContext.Provider value={value}>{children}</RecipeContext.Provider>;
}

export function useRecipes() {
  const ctx = useContext(RecipeContext);
  if (!ctx) {
    throw new Error('useRecipes must be used inside a RecipeProvider');
  }
  return ctx;
}
