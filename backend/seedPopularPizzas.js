import mongoose from 'mongoose';
import dotenv from 'dotenv';
import PopularPizza from './models/PopularPizza.js';
import Inventory from './models/Inventory.js';

dotenv.config();

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected');

    const count = await PopularPizza.countDocuments();
    if (count > 0) {
      console.log('Popular pizzas already exist. Exiting.');
      process.exit(0);
    }

    console.log('Fetching inventory...');
    const bases = await Inventory.find({ category: { $regex: /^base$/i } });
    const sauces = await Inventory.find({ category: { $regex: /^sauce$/i } });
    const cheeses = await Inventory.find({ category: { $regex: /^cheese$/i } });
    const veggies = await Inventory.find({ category: { $regex: /^veggie$/i } });
    const meats = await Inventory.find({ category: { $regex: /^meat$/i } });

    if (!bases.length || !sauces.length || !cheeses.length) {
      console.error('Core inventory (base, sauce, cheese) is missing. Cannot seed pizzas.');
      process.exit(1);
    }

    // Helper to find an ingredient by name (case insensitive) or return the first available
    const getIng = (arr, name) => arr.find(i => i.name.toLowerCase().includes(name.toLowerCase()))?._id || arr[0]._id;

    const baseCrust = bases[0]._id;
    const sauceTomato = getIng(sauces, 'tomato');
    const cheeseMozz = getIng(cheeses, 'mozzarella');

    // Veggies
    const vOnion = getIng(veggies, 'onion');
    const vCapsicum = getIng(veggies, 'capsicum');
    const vMushroom = getIng(veggies, 'mushroom');
    const vOlive = getIng(veggies, 'olive');
    const vJalapeno = getIng(veggies, 'jalapeno');
    const vCorn = getIng(veggies, 'corn');
    const vPaneer = getIng(veggies, 'paneer');

    // Meats
    const mChicken = getIng(meats, 'chicken');
    const mPepperoni = getIng(meats, 'pepperoni');
    const mSausage = getIng(meats, 'sausage');

    const pizzas = [
      {
        name: 'Margherita Supreme',
        description: 'A classic delight with 100% real mozzarella cheese, rich tomato sauce, and a perfectly baked golden crust.',
        image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800&fit=crop&q=80',
        size: 'medium',
        base: baseCrust,
        sauce: sauceTomato,
        cheese: cheeseMozz,
        veggies: [],
        meats: [],
        price: 349,
        rating: 4.8,
        isVeg: true,
        isPopular: true
      },
      {
        name: 'Veggie Overload',
        description: 'Loaded with fresh crunchy onions, crisp capsicum, juicy tomatoes, and jalapenos on a classic crust.',
        image: 'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=800&fit=crop&q=80',
        size: 'medium',
        base: baseCrust,
        sauce: sauceTomato,
        cheese: cheeseMozz,
        veggies: [vOnion, vCapsicum, vMushroom, vOlive],
        meats: [],
        price: 449,
        rating: 4.6,
        isVeg: true,
        isPopular: true
      },
      {
        name: 'Chicken Dominator',
        description: 'For meat lovers! Loaded with double pepper barbecue chicken, peri-peri chicken, and grilled chicken rashers.',
        image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&fit=crop&q=80',
        size: 'large',
        base: baseCrust,
        sauce: sauceTomato,
        cheese: cheeseMozz,
        veggies: [vOnion, vJalapeno],
        meats: [mChicken, mSausage],
        price: 699,
        rating: 4.9,
        isVeg: false,
        isPopular: true
      },
      {
        name: 'Pepperoni Feast',
        description: 'The all-time favorite! Generous portions of spicy pepperoni topped with gooey mozzarella cheese.',
        image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=800&fit=crop&q=80',
        size: 'medium',
        base: baseCrust,
        sauce: sauceTomato,
        cheese: cheeseMozz,
        veggies: [],
        meats: [mPepperoni],
        price: 549,
        rating: 4.7,
        isVeg: false,
        isPopular: true
      },
      {
        name: 'Farmhouse Delight',
        description: 'A blend of fresh spinach, mushrooms, roasted garlic, and feta cheese, bringing the farm to your table.',
        image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&fit=crop&q=80',
        size: 'medium',
        base: baseCrust,
        sauce: sauceTomato,
        cheese: cheeseMozz,
        veggies: [vMushroom, vOnion, vCorn],
        meats: [],
        price: 499,
        rating: 4.5,
        isVeg: true,
        isPopular: true
      },
      {
        name: 'Spicy Paneer Burst',
        description: 'Cubes of spicy marinated paneer, fresh capsicum, red paprika, and onions on a cheese burst crust.',
        image: 'https://images.unsplash.com/photo-1590947132387-155cc02f3212?w=800&fit=crop&q=80',
        size: 'medium',
        base: baseCrust,
        sauce: sauceTomato,
        cheese: cheeseMozz,
        veggies: [vPaneer, vCapsicum, vOnion, vJalapeno],
        meats: [],
        price: 529,
        rating: 4.8,
        isVeg: true,
        isPopular: true
      }
    ];

    await PopularPizza.insertMany(pizzas);
    console.log(`✅ Successfully seeded ${pizzas.length} popular pizzas`);
    process.exit(0);
  } catch (error) {
    console.error('Error seeding pizzas:', error);
    process.exit(1);
  }
};

seed();
