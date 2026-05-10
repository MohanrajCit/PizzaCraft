import express from 'express';
import { createCustomPizza, getIngredients, getMyPizzas, getPizzaById, deletePizza, calculatePrice } from '../controllers/pizzaController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/ingredients', protect, getIngredients);
router.get('/calculate-price', protect, calculatePrice);
router.get('/my-pizzas', protect, getMyPizzas);
router.get('/:id', protect, getPizzaById);
router.post('/custom', protect, createCustomPizza);
router.delete('/:id', protect, deletePizza);

export default router;
