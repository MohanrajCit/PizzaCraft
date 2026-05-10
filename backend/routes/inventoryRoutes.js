import express from 'express';
import { getAllInventory, getInventoryItem, createInventoryItem, updateInventoryItem, deleteInventoryItem, getLowStockItems, seedInventory } from '../controllers/inventoryController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, getAllInventory);
router.get('/low-stock', protect, adminOnly, getLowStockItems);
router.get('/:id', protect, getInventoryItem);
router.post('/', protect, adminOnly, createInventoryItem);
router.post('/seed', protect, adminOnly, seedInventory);
router.put('/:id', protect, adminOnly, updateInventoryItem);
router.delete('/:id', protect, adminOnly, deleteInventoryItem);

export default router;
