import Pizza from '../models/Pizza.js';
import Inventory from '../models/Inventory.js';

export const createCustomPizza = async (req, res, next) => {
  try {
    const { name, base, sauce, cheese, veggies, meats, size } = req.body;
    if (!base || !sauce || !cheese) {
      return res.status(400).json({ success: false, message: 'Base, sauce, and cheese are required' });
    }
    const baseItem = await Inventory.findById(base);
    const sauceItem = await Inventory.findById(sauce);
    const cheeseItem = await Inventory.findById(cheese);
    if (!baseItem || baseItem.category !== 'base') return res.status(400).json({ success: false, message: 'Invalid base' });
    if (!sauceItem || sauceItem.category !== 'sauce') return res.status(400).json({ success: false, message: 'Invalid sauce' });
    if (!cheeseItem || cheeseItem.category !== 'cheese') return res.status(400).json({ success: false, message: 'Invalid cheese' });
    if (baseItem.quantity < 1) return res.status(400).json({ success: false, message: `${baseItem.name} out of stock` });
    if (sauceItem.quantity < 1) return res.status(400).json({ success: false, message: `${sauceItem.name} out of stock` });
    if (cheeseItem.quantity < 1) return res.status(400).json({ success: false, message: `${cheeseItem.name} out of stock` });

    let totalPrice = baseItem.price + sauceItem.price + cheeseItem.price;
    const validVeggies = [];
    if (veggies?.length) {
      for (const id of veggies) {
        const v = await Inventory.findById(id);
        if (!v || v.category !== 'veggie') return res.status(400).json({ success: false, message: `Invalid veggie` });
        if (v.quantity < 1) return res.status(400).json({ success: false, message: `${v.name} out of stock` });
        totalPrice += v.price;
        validVeggies.push(id);
      }
    }
    const validMeats = [];
    if (meats?.length) {
      for (const id of meats) {
        const m = await Inventory.findById(id);
        if (!m || m.category !== 'meat') return res.status(400).json({ success: false, message: `Invalid meat` });
        if (m.quantity < 1) return res.status(400).json({ success: false, message: `${m.name} out of stock` });
        totalPrice += m.price;
        validMeats.push(id);
      }
    }
    const mult = size === 'small' ? 0.8 : size === 'large' ? 1.3 : 1;
    totalPrice = Math.round(totalPrice * mult);

    const pizza = await Pizza.create({ name: name || 'Custom Pizza', base, sauce, cheese, veggies: validVeggies, meats: validMeats, totalPrice, size: size || 'medium', isCustom: true, createdBy: req.user._id });
    const populated = await Pizza.findById(pizza._id).populate('base', 'name price').populate('sauce', 'name price').populate('cheese', 'name price').populate('veggies', 'name price').populate('meats', 'name price');
    res.status(201).json({ success: true, pizza: populated });
  } catch (error) { next(error); }
};

export const getIngredients = async (req, res, next) => {
  try {
    const [bases, sauces, cheeses, veggies, meats] = await Promise.all([
      Inventory.find({ category: { $regex: /^base$/i }, isAvailable: true, quantity: { $gt: 0 } }).select('name price category quantity'),
      Inventory.find({ category: { $regex: /^sauce$/i }, isAvailable: true, quantity: { $gt: 0 } }).select('name price category quantity'),
      Inventory.find({ category: { $regex: /^cheese$/i }, isAvailable: true, quantity: { $gt: 0 } }).select('name price category quantity'),
      Inventory.find({ category: { $regex: /^veggie$/i }, isAvailable: true, quantity: { $gt: 0 } }).select('name price category quantity'),
      Inventory.find({ category: { $regex: /^meat$/i }, isAvailable: true, quantity: { $gt: 0 } }).select('name price category quantity'),
    ]);
    res.status(200).json({ success: true, ingredients: { bases, sauces, cheeses, veggies, meats } });
  } catch (error) { next(error); }
};

export const getMyPizzas = async (req, res, next) => {
  try {
    const pizzas = await Pizza.find({ createdBy: req.user._id }).populate('base', 'name price').populate('sauce', 'name price').populate('cheese', 'name price').populate('veggies', 'name price').populate('meats', 'name price').sort({ createdAt: -1 });
    res.status(200).json({ success: true, pizzas });
  } catch (error) { next(error); }
};

export const getPizzaById = async (req, res, next) => {
  try {
    const pizza = await Pizza.findById(req.params.id).populate('base', 'name price').populate('sauce', 'name price').populate('cheese', 'name price').populate('veggies', 'name price').populate('meats', 'name price');
    if (!pizza) return res.status(404).json({ success: false, message: 'Pizza not found' });
    res.status(200).json({ success: true, pizza });
  } catch (error) { next(error); }
};

export const deletePizza = async (req, res, next) => {
  try {
    const pizza = await Pizza.findOne({ _id: req.params.id, createdBy: req.user._id });
    if (!pizza) return res.status(404).json({ success: false, message: 'Pizza not found' });
    await pizza.deleteOne();
    res.status(200).json({ success: true, message: 'Pizza deleted' });
  } catch (error) { next(error); }
};

export const calculatePrice = async (req, res, next) => {
  try {
    const { base, sauce, cheese, veggies, meats, size } = req.query;
    let total = 0;
    if (base) { const b = await Inventory.findOne({ _id: base, category: { $regex: /^base$/i } }); if (b) total += b.price; }
    if (sauce) { const s = await Inventory.findOne({ _id: sauce, category: { $regex: /^sauce$/i } }); if (s) total += s.price; }
    if (cheese) { const c = await Inventory.findOne({ _id: cheese, category: { $regex: /^cheese$/i } }); if (c) total += c.price; }
    if (veggies) { for (const id of veggies.split(',')) { const v = await Inventory.findOne({ _id: id.trim(), category: { $regex: /^veggie$/i } }); if (v) total += v.price; } }
    if (meats) { for (const id of meats.split(',')) { const m = await Inventory.findOne({ _id: id.trim(), category: { $regex: /^meat$/i } }); if (m) total += m.price; } }
    const mult = size === 'small' ? 0.8 : size === 'large' ? 1.3 : 1;
    total = Math.round(total * mult);
    res.status(200).json({ success: true, totalPrice: total });
  } catch (error) { next(error); }
};
