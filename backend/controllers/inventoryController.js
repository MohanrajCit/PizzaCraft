import Inventory from '../models/Inventory.js';

// GET /api/inventory
export const getAllInventory = async (req, res, next) => {
  try {
    const { category } = req.query;
    const filter = {};
    if (category) filter.category = category;

    const items = await Inventory.find(filter).sort({ category: 1, name: 1 });
    res.status(200).json({ success: true, count: items.length, items });
  } catch (error) {
    next(error);
  }
};

// GET /api/inventory/:id
export const getInventoryItem = async (req, res, next) => {
  try {
    const item = await Inventory.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Inventory item not found' });
    }
    res.status(200).json({ success: true, item });
  } catch (error) {
    next(error);
  }
};

// POST /api/inventory (Admin)
export const createInventoryItem = async (req, res, next) => {
  try {
    const { name, category, quantity, threshold, price, unit } = req.body;

    if (!name || !category || quantity === undefined || !price) {
      return res.status(400).json({ success: false, message: 'Name, category, quantity, and price are required' });
    }

    const existingItem = await Inventory.findOne({ name, category });
    if (existingItem) {
      return res.status(400).json({ success: false, message: 'Item already exists in this category' });
    }

    const item = await Inventory.create({
      name,
      category,
      quantity,
      threshold: threshold || 10,
      price,
      unit: unit || 'pieces',
    });

    res.status(201).json({ success: true, message: 'Inventory item created', item });
  } catch (error) {
    next(error);
  }
};

// PUT /api/inventory/:id (Admin)
export const updateInventoryItem = async (req, res, next) => {
  try {
    const item = await Inventory.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Inventory item not found' });
    }

    const { name, quantity, threshold, price, isAvailable, unit } = req.body;

    if (name !== undefined) item.name = name;
    if (quantity !== undefined) item.quantity = quantity;
    if (threshold !== undefined) item.threshold = threshold;
    if (price !== undefined) item.price = price;
    if (isAvailable !== undefined) item.isAvailable = isAvailable;
    if (unit !== undefined) item.unit = unit;

    await item.save();

    res.status(200).json({ success: true, message: 'Inventory item updated', item });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/inventory/:id (Admin)
export const deleteInventoryItem = async (req, res, next) => {
  try {
    const item = await Inventory.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Inventory item not found' });
    }

    await item.deleteOne();
    res.status(200).json({ success: true, message: 'Inventory item deleted' });
  } catch (error) {
    next(error);
  }
};

// GET /api/inventory/low-stock
export const getLowStockItems = async (req, res, next) => {
  try {
    const items = await Inventory.find({
      $expr: { $lte: ['$quantity', '$threshold'] },
      isAvailable: true,
    }).sort({ quantity: 1 });

    res.status(200).json({ success: true, count: items.length, items });
  } catch (error) {
    next(error);
  }
};

// POST /api/inventory/seed (Admin - seed initial data)
export const seedInventory = async (req, res, next) => {
  try {
    const existingCount = await Inventory.countDocuments();
    if (existingCount > 0) {
      return res.status(400).json({ success: false, message: 'Inventory already has data. Delete existing items first.' });
    }

    const seedData = [
      // Bases
      { name: 'Thin Crust', category: 'base', quantity: 200, threshold: 20, price: 80, unit: 'pieces' },
      { name: 'Cheese Burst', category: 'base', quantity: 150, threshold: 20, price: 150, unit: 'pieces' },
      { name: 'Pan Base', category: 'base', quantity: 180, threshold: 20, price: 90, unit: 'pieces' },
      { name: 'Wheat Base', category: 'base', quantity: 100, threshold: 15, price: 110, unit: 'pieces' },
      { name: 'Stuffed Crust', category: 'base', quantity: 120, threshold: 15, price: 140, unit: 'pieces' },

      // Sauces
      { name: 'Tomato Sauce', category: 'sauce', quantity: 500, threshold: 50, price: 30, unit: 'portions' },
      { name: 'BBQ Sauce', category: 'sauce', quantity: 300, threshold: 40, price: 40, unit: 'portions' },
      { name: 'White Sauce', category: 'sauce', quantity: 350, threshold: 40, price: 45, unit: 'portions' },
      { name: 'Pesto Sauce', category: 'sauce', quantity: 200, threshold: 30, price: 55, unit: 'portions' },
      { name: 'Spicy Sauce', category: 'sauce', quantity: 250, threshold: 30, price: 35, unit: 'portions' },

      // Cheeses
      { name: 'Mozzarella', category: 'cheese', quantity: 400, threshold: 50, price: 60, unit: 'portions' },
      { name: 'Cheddar', category: 'cheese', quantity: 300, threshold: 40, price: 65, unit: 'portions' },
      { name: 'Parmesan', category: 'cheese', quantity: 200, threshold: 30, price: 80, unit: 'portions' },
      { name: 'Gouda', category: 'cheese', quantity: 150, threshold: 20, price: 75, unit: 'portions' },
      { name: 'Vegan Cheese', category: 'cheese', quantity: 100, threshold: 15, price: 90, unit: 'portions' },

      // Veggies
      { name: 'Onion', category: 'veggie', quantity: 500, threshold: 50, price: 15, unit: 'portions' },
      { name: 'Capsicum', category: 'veggie', quantity: 400, threshold: 40, price: 20, unit: 'portions' },
      { name: 'Tomato', category: 'veggie', quantity: 450, threshold: 40, price: 15, unit: 'portions' },
      { name: 'Mushroom', category: 'veggie', quantity: 300, threshold: 30, price: 30, unit: 'portions' },
      { name: 'Olive', category: 'veggie', quantity: 250, threshold: 25, price: 35, unit: 'portions' },
      { name: 'Jalapeno', category: 'veggie', quantity: 200, threshold: 25, price: 25, unit: 'portions' },
      { name: 'Corn', category: 'veggie', quantity: 350, threshold: 35, price: 20, unit: 'portions' },
      { name: 'Paneer', category: 'veggie', quantity: 250, threshold: 25, price: 50, unit: 'portions' },

      // Meats
      { name: 'Chicken', category: 'meat', quantity: 300, threshold: 30, price: 70, unit: 'portions' },
      { name: 'Pepperoni', category: 'meat', quantity: 250, threshold: 25, price: 80, unit: 'portions' },
      { name: 'Sausage', category: 'meat', quantity: 200, threshold: 20, price: 65, unit: 'portions' },
      { name: 'Bacon', category: 'meat', quantity: 150, threshold: 15, price: 90, unit: 'portions' },
    ];

    const items = await Inventory.insertMany(seedData);
    res.status(201).json({ success: true, message: `Seeded ${items.length} inventory items`, count: items.length });
  } catch (error) {
    next(error);
  }
};
