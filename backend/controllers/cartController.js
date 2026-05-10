import Cart from '../models/Cart.js';
import Pizza from '../models/Pizza.js';
import PopularPizza from '../models/PopularPizza.js';

export const getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id }).populate({ path: 'items.pizza', populate: [{ path: 'base', select: 'name price' }, { path: 'sauce', select: 'name price' }, { path: 'cheese', select: 'name price' }, { path: 'veggies', select: 'name price' }, { path: 'meats', select: 'name price' }] });
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [], totalAmount: 0 });
    }
    res.status(200).json({ success: true, cart });
  } catch (error) { next(error); }
};

export const addToCart = async (req, res, next) => {
  try {
    const { pizzaId, popularPizzaId, quantity } = req.body;
    let targetPizzaId = pizzaId;

    if (popularPizzaId) {
      const popular = await PopularPizza.findById(popularPizzaId);
      if (!popular) return res.status(404).json({ success: false, message: 'Popular pizza not found' });

      const newPizza = await Pizza.create({
        name: popular.name,
        description: popular.description,
        base: popular.base,
        sauce: popular.sauce,
        cheese: popular.cheese,
        veggies: popular.veggies,
        meats: popular.meats,
        totalPrice: popular.price,
        size: popular.size,
        isCustom: false,
        image: popular.image,
        createdBy: req.user._id
      });
      targetPizzaId = newPizza._id;
    }

    if (!targetPizzaId) return res.status(400).json({ success: false, message: 'Pizza ID is required' });
    const pizza = await Pizza.findById(targetPizzaId);
    if (!pizza) return res.status(404).json({ success: false, message: 'Pizza not found' });

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = await Cart.create({ user: req.user._id, items: [], totalAmount: 0 });

    const existingIdx = cart.items.findIndex(item => item.pizza.toString() === targetPizzaId.toString());
    if (existingIdx > -1) {
      cart.items[existingIdx].quantity += (quantity || 1);
    } else {
      cart.items.push({ pizza: targetPizzaId, quantity: quantity || 1, price: pizza.totalPrice });
    }
    cart.calculateTotal();
    await cart.save();

    const populated = await Cart.findById(cart._id).populate({ path: 'items.pizza', populate: [{ path: 'base', select: 'name price' }, { path: 'sauce', select: 'name price' }, { path: 'cheese', select: 'name price' }, { path: 'veggies', select: 'name price' }, { path: 'meats', select: 'name price' }] });
    res.status(200).json({ success: true, message: 'Added to cart', cart: populated });
  } catch (error) { next(error); }
};

export const updateCartItem = async (req, res, next) => {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;
    if (!quantity || quantity < 1) return res.status(400).json({ success: false, message: 'Valid quantity required' });

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ success: false, message: 'Cart not found' });

    const item = cart.items.id(itemId);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found in cart' });
    item.quantity = quantity;
    cart.calculateTotal();
    await cart.save();

    const populated = await Cart.findById(cart._id).populate({ path: 'items.pizza', populate: [{ path: 'base', select: 'name price' }, { path: 'sauce', select: 'name price' }, { path: 'cheese', select: 'name price' }, { path: 'veggies', select: 'name price' }, { path: 'meats', select: 'name price' }] });
    res.status(200).json({ success: true, cart: populated });
  } catch (error) { next(error); }
};

export const removeFromCart = async (req, res, next) => {
  try {
    const { itemId } = req.params;
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ success: false, message: 'Cart not found' });

    cart.items = cart.items.filter(item => item._id.toString() !== itemId);
    cart.calculateTotal();
    await cart.save();

    const populated = await Cart.findById(cart._id).populate({ path: 'items.pizza', populate: [{ path: 'base', select: 'name price' }, { path: 'sauce', select: 'name price' }, { path: 'cheese', select: 'name price' }, { path: 'veggies', select: 'name price' }, { path: 'meats', select: 'name price' }] });
    res.status(200).json({ success: true, message: 'Item removed', cart: populated });
  } catch (error) { next(error); }
};

export const clearCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (cart) { cart.items = []; cart.totalAmount = 0; await cart.save(); }
    res.status(200).json({ success: true, message: 'Cart cleared' });
  } catch (error) { next(error); }
};
