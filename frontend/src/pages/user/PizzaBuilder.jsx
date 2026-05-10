import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchIngredients, createCustomPizza } from '../../redux/slices/pizzaSlice';
import { addToCart } from '../../redux/slices/cartSlice';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../../api/axios';

// Components
import { getIngredientImage, ingredientImages } from '../../constants/ingredientImages';

const PizzaBuilder = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { ingredients, loading, error } = useSelector((state) => state.pizza);
  
  const preset = location.state?.presetPizza || null;

  const getInitialSelections = (presetData) => ({
    base: presetData?.base ? (typeof presetData.base === 'object' ? presetData.base._id : presetData.base) : '',
    sauce: presetData?.sauce ? (typeof presetData.sauce === 'object' ? presetData.sauce._id : presetData.sauce) : '',
    cheese: presetData?.cheese ? (typeof presetData.cheese === 'object' ? presetData.cheese._id : presetData.cheese) : '',
    veggies: Array.isArray(presetData?.veggies) ? presetData.veggies.map(v => typeof v === 'object' ? v._id : v) : [],
    meats: Array.isArray(presetData?.meats) ? presetData.meats.map(m => typeof m === 'object' ? m._id : m) : [],
    size: presetData?.size || 'medium'
  });

  const [selections, setSelections] = useState(getInitialSelections(preset));

  // Reactive synchronization for preset loads/resets
  useEffect(() => {
    setSelections(getInitialSelections(location.state?.presetPizza));
  }, [location.state?.presetPizza]);
  
  const [livePrice, setLivePrice] = useState(0);

  useEffect(() => {
    dispatch(fetchIngredients());
  }, [dispatch]);

  useEffect(() => {
    const calculatePrice = async () => {
      try {
        const query = new URLSearchParams();
        if (selections.base) query.append('base', selections.base);
        if (selections.sauce) query.append('sauce', selections.sauce);
        if (selections.cheese) query.append('cheese', selections.cheese);
        if (selections.veggies.length > 0) query.append('veggies', selections.veggies.join(','));
        if (selections.meats.length > 0) query.append('meats', selections.meats.join(','));
        query.append('size', selections.size);

        if (selections.base && selections.sauce && selections.cheese) {
           const res = await api.get(`/pizzas/calculate-price?${query.toString()}`);
           setLivePrice(res.data.totalPrice);
        } else {
           setLivePrice(0);
        }
      } catch (err) {
        console.error('Failed to calculate price', err);
      }
    };
    
    calculatePrice();
  }, [selections]);

  const handleSelect = (category, id) => {
    if (category === 'veggies' || category === 'meats') {
      const arr = selections[category];
      if (arr.includes(id)) {
        setSelections({ ...selections, [category]: arr.filter(i => i !== id) });
      } else {
        setSelections({ ...selections, [category]: [...arr, id] });
      }
    } else {
      setSelections({ ...selections, [category]: id });
    }
  };

  const handleAddToCart = async () => {
    if (!selections.base || !selections.sauce || !selections.cheese) {
      toast.error('Please select a base, sauce, and cheese');
      return;
    }

    try {
      const res = await dispatch(createCustomPizza(selections)).unwrap();
      await dispatch(addToCart({ pizzaId: res._id, quantity: 1 })).unwrap();
      navigate('/cart');
    } catch (err) {
      // Error handled in thunk
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-screen" style={{ background: 'linear-gradient(to bottom, #1f1f1f, #111111)' }}>
      <motion.div 
        animate={{ rotate: 360 }}
        transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
        className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full mb-4"
      />
      <p className="text-lg font-medium text-gray-400">Loading Menu...</p>
    </div>
  );

  if (error) return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center p-8" style={{ background: 'linear-gradient(to bottom, #1f1f1f, #111111)' }}>
      <p className="text-gray-400 mb-6">{error}</p>
      <button 
        onClick={() => dispatch(fetchIngredients())}
        className="px-6 py-2 bg-orange-500 text-white rounded-full font-bold hover:bg-orange-600 transition-colors"
      >
        Retry
      </button>
    </div>
  );

  const renderOptions = (items, category, type = 'radio') => {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 mt-4">
        <AnimatePresence>
          {items.map(item => {
            const isSelected = type === 'checkbox' 
              ? selections[category].includes(item._id)
              : selections[category] === item._id;
              
            return (
              <motion.div 
                key={item._id}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => handleSelect(category, item._id)}
                className={`group relative overflow-hidden rounded-2xl cursor-pointer border transition-all duration-300 ${
                  isSelected 
                    ? 'border-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.4)] ring-1 ring-orange-500' 
                    : 'border-white/10 hover:border-white/30 hover:shadow-lg'
                }`}
                style={{ height: '120px' }}
              >
                <div className="absolute inset-0 w-full h-full bg-[#1e1e1e]">
                  <img 
                    src={getIngredientImage(item.category || category, item.name)} 
                    alt={item.name} 
                    className={`w-full h-full transition-transform duration-500 group-hover:scale-110 ${category === 'base' ? 'object-cover' : 'object-contain p-3 drop-shadow-2xl'}`}
                    loading="lazy"
                    onError={(e) => {
                      e.target.onerror = null;
                      const catStr = item.category || category;
                      const fallbackKey = catStr.replace(/s$/, ''); // singularize (bases -> base)
                      e.target.src = ingredientImages.placeholders[fallbackKey] || ingredientImages.placeholders.base;
                    }}
                  />
                  <div 
                    className="absolute inset-0 transition-opacity duration-300"
                    style={{ 
                      background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.15) 100%)',
                      opacity: isSelected ? 0.9 : 1
                    }} 
                  />
                </div>
                
                <div className="absolute bottom-0 left-0 w-full p-3 flex justify-between items-end z-10 pointer-events-none">
                  <div className="flex flex-col">
                    <span className="font-bold text-white text-sm tracking-wide leading-tight drop-shadow-md">
                      {item.name}
                    </span>
                    <span className="font-semibold text-xs text-orange-400 mt-0.5">
                      +₹{item.price}
                    </span>
                  </div>
                  {isSelected && (
                    <motion.div 
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center text-white text-[12px] shadow-lg flex-shrink-0"
                    >
                      ✓
                    </motion.div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    );
  };

  const selectedCount = (Array.isArray(selections?.veggies) ? selections.veggies.length : 0) + 
                        (Array.isArray(selections?.meats) ? selections.meats.length : 0);

  return (
    <div className="min-h-screen bg-[#111111]">
      <div className="flex flex-col lg:flex-row w-full max-w-[1800px] mx-auto">
        
        {/* LEFT SIDE: Pizza Preview (Sticky) */}
        <div className="w-full lg:w-[40%] xl:w-[45%] lg:sticky lg:top-0 h-auto lg:h-screen flex flex-col justify-center items-center p-8 lg:p-12 border-r border-white/5 bg-[#151515] relative z-10 shadow-2xl overflow-hidden">
          {/* Ambient Glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] bg-orange-500/10 blur-[120px] rounded-full pointer-events-none" />
          
          <div className="w-full max-w-md mx-auto relative z-10 flex flex-col h-full justify-center">
            
            <div className="mb-12 text-center">
              <h1 className="text-4xl lg:text-5xl font-black text-white tracking-tight mb-4">Build Your Pizza</h1>
              <p className="text-gray-400 text-base">Select high-quality ingredients from our premium selection to craft your perfect pizza.</p>
            </div>

            <div className="flex flex-col bg-white/5 border border-white/10 rounded-3xl p-8 shadow-2xl backdrop-blur-md">
              <div className="flex justify-between items-end mb-8">
                <div>
                  <p className="text-gray-400 text-sm font-bold uppercase tracking-wider mb-2">Your Order</p>
                  <p className="text-white font-medium capitalize text-lg">
                    {selections.size} Size • {selectedCount} Toppings
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-gray-400 text-sm font-bold uppercase tracking-wider mb-2">Total</p>
                  <p className="text-4xl font-black text-orange-400">₹{livePrice}</p>
                </div>
              </div>
              
              <button 
                onClick={handleAddToCart}
                disabled={!selections.base || !selections.sauce || !selections.cheese}
                className="group w-full py-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold text-lg rounded-xl shadow-[0_10px_30px_rgba(249,115,22,0.3)] hover:shadow-[0_15px_40px_rgba(249,115,22,0.5)] hover:-translate-y-1 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-none flex justify-center items-center gap-3"
              >
                Add to Cart
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </button>
            </div>

          </div>
        </div>

        {/* RIGHT SIDE: Ingredients Selection */}
        <div className="w-full lg:w-[60%] xl:w-[55%] p-6 md:p-8 lg:p-16 pb-40 overflow-y-auto" style={{ background: 'linear-gradient(to bottom, #1f1f1f, #111111)' }}>
          
          <div className="space-y-10 max-w-4xl mx-auto">
            
            {/* Size Selection */}
            <section>
              <div className="mb-4">
                <h3 className="text-2xl font-bold text-white tracking-tight">1. Choose Size</h3>
                <p className="text-gray-400 text-sm">Select the perfect portion for your hunger.</p>
              </div>
              <div className="flex gap-3">
                {['small', 'medium', 'large'].map(size => (
                  <button 
                    key={size}
                    onClick={() => setSelections({...selections, size})}
                    className={`flex-1 py-4 rounded-xl text-sm font-bold capitalize transition-all border ${
                      selections.size === size 
                        ? 'bg-orange-500 border-orange-500 text-white shadow-lg shadow-orange-500/25 scale-[1.02]' 
                        : 'bg-[#1a1a1a] border-white/10 text-gray-400 hover:border-white/20 hover:bg-[#222]'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </section>

            {/* Categories */}
            {[
              { id: 'base', title: '2. Select Crust', desc: 'The foundation of a perfect pizza.', items: ingredients?.bases, required: true },
              { id: 'sauce', title: '3. Pick a Sauce', desc: 'Rich, flavorful, and perfectly spread.', items: ingredients?.sauces, required: true },
              { id: 'cheese', title: '4. Add Cheese', desc: 'Premium melted goodness.', items: ingredients?.cheeses, required: true },
              { id: 'veggies', title: '5. Fresh Veggies', desc: 'Crisp, colorful, and healthy additions.', items: ingredients?.veggies, multi: true },
              { id: 'meats', title: '6. Premium Meats', desc: 'Hearty proteins for maximum flavor.', items: ingredients?.meats, multi: true },
            ].map((cat) => (
              <section key={cat.id} className="pt-6 border-t border-white/5">
                <div className="flex justify-between items-end mb-4">
                  <div>
                    <h3 className="text-2xl font-bold text-white tracking-tight">
                      {cat.title}
                      {cat.required && <span className="text-orange-500 ml-1">*</span>}
                    </h3>
                    <p className="text-gray-400 text-sm mt-1">{cat.desc}</p>
                  </div>
                  {cat.multi && <span className="text-xs font-semibold text-gray-500 bg-white/5 px-3 py-1 rounded-full border border-white/5">Multi-select</span>}
                </div>
                {renderOptions(cat.items || [], cat.id, cat.multi ? 'checkbox' : 'radio')}
              </section>
            ))}
          </div>
        </div>
      </div>

      {/* Sticky Mobile Add To Cart (Desktop has the sticky left pane) */}
      <div className="fixed bottom-0 left-0 w-full z-50 bg-[#151515]/95 backdrop-blur-xl border-t border-white/10 p-4 lg:hidden">
        <div className="flex justify-between items-center px-2">
          <div className="flex flex-col">
            <span className="text-gray-400 text-xs uppercase tracking-wider font-bold">Total</span>
            <span className="text-2xl font-black text-white">₹{livePrice}</span>
          </div>
          <button 
            onClick={handleAddToCart}
            disabled={!selections.base || !selections.sauce || !selections.cheese}
            className="px-8 py-3 bg-orange-500 text-white font-bold rounded-full shadow-lg shadow-orange-500/25 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Add to Cart
          </button>
        </div>
      </div>
      
      {/* Desktop Add to Cart is now inside the left panel */}

    </div>
  );
};

export default PizzaBuilder;
