import 'dotenv/config';
import mongoose from 'mongoose';
import Inventory from './models/Inventory.js';

const test = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected');
  
  const bases = await Inventory.find({ category: 'base' });
  console.log('Bases total:', bases.length);
  
  const basesAvailable = await Inventory.find({ category: 'base', isAvailable: true, quantity: { $gt: 0 } });
  console.log('Bases available:', basesAvailable.length);
  
  process.exit(0);
};

test();
