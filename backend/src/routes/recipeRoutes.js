import { Router } from 'express';
import {
  handleCreateRecipe,
  handleDeleteRecipe,
  handleGenerateRecipe,
  handleGetRecipeById,
  handleGetRecipes,
  handleRefreshRecipeImage,
  handleUpdateRecipe,
} from '../controllers/recipeController.js';

const router = Router();

router.post('/generate', handleGenerateRecipe);
router.post('/', handleCreateRecipe);
router.get('/', handleGetRecipes);
router.get('/:id', handleGetRecipeById);
router.post('/:id/refresh-image', handleRefreshRecipeImage);
router.put('/:id', handleUpdateRecipe);
router.delete('/:id', handleDeleteRecipe);

export default router;
