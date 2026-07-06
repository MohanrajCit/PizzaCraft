import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Inventory from './models/Inventory.js';

dotenv.config();

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected');

    const existingCount = await Inventory.countDocuments();
    if (existingCount > 0) {
      console.log('Inventory already seeded. Exiting.');
      process.exit(0);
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
    console.log(`✅ Successfully seeded ${items.length} inventory items`);
    process.exit(0);
  } catch (error) {
    console.error('Error seeding inventory:', error);
    process.exit(1);
  }
};

seed();
