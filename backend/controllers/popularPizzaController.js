import PopularPizza from '../models/PopularPizza.js';

// Public routes
export const getPopularPizzas = async (req, res, next) => {
  try {
    const pizzas = await PopularPizza.find({ isPopular: true })
      .populate('base', 'name price')
      .populate('sauce', 'name price')
      .populate('cheese', 'name price')
      .populate('veggies', 'name price')
      .populate('meats', 'name price')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, pizzas });
  } catch (error) {
    next(error);
  }
};

export const getPopularPizzaById = async (req, res, next) => {
  try {
    const pizza = await PopularPizza.findById(req.params.id)
      .populate('base', 'name price')
      .populate('sauce', 'name price')
      .populate('cheese', 'name price')
      .populate('veggies', 'name price')
      .populate('meats', 'name price');
    if (!pizza) return res.status(404).json({ success: false, message: 'Popular pizza not found' });
    res.status(200).json({ success: true, pizza });
  } catch (error) {
    next(error);
  }
};

// Admin protected routes
export const createPopularPizza = async (req, res, next) => {
  try {
    const pizza = await PopularPizza.create(req.body);
    const populated = await PopularPizza.findById(pizza._id)
      .populate('base', 'name price')
      .populate('sauce', 'name price')
      .populate('cheese', 'name price')
      .populate('veggies', 'name price')
      .populate('meats', 'name price');
    res.status(201).json({ success: true, pizza: populated });
  } catch (error) {
    next(error);
  }
};

export const updatePopularPizza = async (req, res, next) => {
  try {
    const pizza = await PopularPizza.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('base', 'name price')
      .populate('sauce', 'name price')
      .populate('cheese', 'name price')
      .populate('veggies', 'name price')
      .populate('meats', 'name price');
    if (!pizza) return res.status(404).json({ success: false, message: 'Popular pizza not found' });
    res.status(200).json({ success: true, pizza });
  } catch (error) {
    next(error);
  }
};

export const deletePopularPizza = async (req, res, next) => {
  try {
    const pizza = await PopularPizza.findByIdAndDelete(req.params.id);
    if (!pizza) return res.status(404).json({ success: false, message: 'Popular pizza not found' });
    res.status(200).json({ success: true, message: 'Popular pizza deleted' });
  } catch (error) {
    next(error);
  }
};
