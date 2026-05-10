import express from 'express';
import {
  getPopularPizzas,
  getPopularPizzaById,
  createPopularPizza,
  updatePopularPizza,
  deletePopularPizza
} from '../controllers/popularPizzaController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getPopularPizzas);
router.get('/:id', getPopularPizzaById);

router.post('/', protect, adminOnly, createPopularPizza);
router.put('/:id', protect, adminOnly, updatePopularPizza);
router.delete('/:id', protect, adminOnly, deletePopularPizza);

export default router;
