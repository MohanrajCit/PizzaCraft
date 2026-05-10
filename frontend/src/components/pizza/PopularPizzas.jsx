import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import { addToCart } from '../../redux/slices/cartSlice';

const PopularPizzas = () => {
  const [pizzas, setPizzas] = useState([]);
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPopularPizzas = async () => {
      try {
        const res = await api.get('/popular-pizzas');
        setPizzas(res.data.pizzas);
      } catch (err) {
        console.error('Failed to fetch popular pizzas', err);
      } finally {
        setLoading(false);
      }
    };
    fetchPopularPizzas();
  }, []);

  const handleAddToCart = async (pizza) => {
    try {
      await dispatch(addToCart({ popularPizzaId: pizza._id, quantity: 1 })).unwrap();
      toast.success(`${pizza.name} added to cart!`);
    } catch (err) {
      toast.error('Failed to add to cart');
    }
  };

  const handleCustomize = (pizza) => {
    // Navigate to builder, passing the state
    navigate('/build-pizza', { state: { presetPizza: pizza } });
  };

  if (loading) {
    return (
      <section className="mb-12">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          <span>⭐</span> Popular Picks
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-[350px] bg-gray-200 rounded-2xl animate-pulse" />
          ))}
        </div>
      </section>
    );
  }

  if (!pizzas || pizzas.length === 0) {
    return (
      <section className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <span>⭐</span> Popular Picks
            </h2>
            <p className="text-sm text-gray-500 mt-1">Chef recommended ready-to-order signature pizzas</p>
          </div>
        </div>
        <div className="p-10 rounded-2xl text-center border border-gray-100 bg-white shadow-sm">
          <p className="text-4xl mb-3">🍕</p>
          <p className="text-gray-500 font-medium">Popular pizzas coming soon</p>
        </div>
      </section>
    );
  }

  return (
    <section className="mb-12">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <span>⭐</span> Popular Picks
          </h2>
          <p className="text-sm text-gray-500 mt-1">Chef recommended ready-to-order signature pizzas</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {pizzas.map((pizza, i) => (
          <motion.div
            key={pizza._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 flex flex-col group"
          >
            <div className="relative h-48 w-full overflow-hidden bg-gray-50 flex items-center justify-center p-4">
              <img
                src={pizza.image}
                alt={pizza.name}
                className="w-full h-full object-contain drop-shadow-xl group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
                onError={(e) => {
                  e.target.src = 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&fit=crop&q=80';
                }}
              />
              <div className="absolute top-3 left-3 bg-white/90 backdrop-blur px-2 py-1 rounded-lg text-xs font-bold shadow-sm flex items-center gap-1">
                <span className={pizza.isVeg ? 'text-green-600' : 'text-red-600'}>
                  {pizza.isVeg ? '🟢 Veg' : '🔴 Non-Veg'}
                </span>
              </div>
              <div className="absolute top-3 right-3 bg-white/90 backdrop-blur px-2 py-1 rounded-lg text-xs font-bold shadow-sm flex items-center gap-1 text-yellow-600">
                ⭐ {pizza.rating}
              </div>
            </div>

            <div className="p-5 flex flex-col flex-grow">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-lg text-gray-800 leading-tight">{pizza.name}</h3>
                <span className="font-black text-orange-600 text-lg">₹{pizza.price}</span>
              </div>
              
              <p className="text-sm text-gray-500 mb-4 line-clamp-2">{pizza.description}</p>
              
              <div className="mt-auto flex items-center gap-2">
                <button
                  onClick={() => handleAddToCart(pizza)}
                  className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold py-2.5 rounded-xl hover:shadow-lg hover:-translate-y-0.5 transition-all"
                >
                  Add to Cart
                </button>
                <button
                  onClick={() => handleCustomize(pizza)}
                  className="px-4 py-2.5 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition-colors border border-gray-200"
                >
                  Customize
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default PopularPizzas;
