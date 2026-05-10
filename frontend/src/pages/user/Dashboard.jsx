import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../../api/axios';
import PopularPizzas from '../../components/pizza/PopularPizzas';

const CATEGORY_CONFIG = {
  base: { icon: '🥖', label: 'Pizza Bases', color: 'from-amber-400 to-orange-500', bg: 'bg-amber-50', border: 'border-amber-200' },
  sauce: { icon: '🍅', label: 'Sauces', color: 'from-red-400 to-rose-500', bg: 'bg-red-50', border: 'border-red-200' },
  cheese: { icon: '🧀', label: 'Cheeses', color: 'from-yellow-400 to-amber-500', bg: 'bg-yellow-50', border: 'border-yellow-200' },
  veggie: { icon: '🥗', label: 'Fresh Veggies', color: 'from-green-400 to-emerald-500', bg: 'bg-green-50', border: 'border-green-200' },
  meat: { icon: '🥩', label: 'Premium Meats', color: 'from-rose-400 to-red-600', bg: 'bg-rose-50', border: 'border-rose-200' },
};

const statusConfig = {
  'Order Received': { color: 'bg-orange-100 text-orange-700', step: 0 },
  'In Kitchen': { color: 'bg-yellow-100 text-yellow-700', step: 1 },
  'Sent To Delivery': { color: 'bg-blue-100 text-blue-700', step: 2 },
  'Delivered': { color: 'bg-green-100 text-green-700', step: 3 },
};

const Dashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const [recentOrders, setRecentOrders] = useState([]);
  const [ingredients, setIngredients] = useState(null);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ingredientsLoading, setIngredientsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('base');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [ordersRes, ingredientsRes] = await Promise.all([
          api.get('/orders'),
          api.get('/pizzas/ingredients'),
        ]);
        setRecentOrders(ordersRes.data.orders.slice(0, 3));
        setIngredients(ingredientsRes.data.ingredients);
      } catch (err) {
        console.error('Failed to fetch dashboard data', err);
      } finally {
        setOrdersLoading(false);
        setIngredientsLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const categoryItems = {
    base: ingredients?.bases || [],
    sauce: ingredients?.sauces || [],
    cheese: ingredients?.cheeses || [],
    veggie: ingredients?.veggies || [],
    meat: ingredients?.meats || [],
  };

  const totalVarieties = ingredients
    ? Object.values(categoryItems).reduce((sum, arr) => sum + arr.length, 0)
    : 0;

  return (
    <div className="max-w-6xl mx-auto pb-12">
      {/* Welcome Header */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Hello, <span className="text-orange-500">{user?.name}</span>! 👋
          </h1>
          <p className="text-gray-500 mt-1">Ready to craft your next pizza masterpiece?</p>
        </div>
        <Link
          to="/build-pizza"
          className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold rounded-xl shadow hover:shadow-xl transform hover:-translate-y-0.5 transition-all flex items-center gap-2"
        >
          <span>🍕</span> Build a Pizza
        </Link>
      </motion.div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-10">
        {[
          { label: 'Account Status', value: 'Verified ✓', color: 'text-green-600', bg: 'bg-green-100', icon: '✅' },
          { label: 'Total Orders', value: recentOrders.length > 0 ? recentOrders.length + '+' : '0', color: 'text-orange-600', bg: 'bg-orange-100', icon: '📦' },
          { label: 'Ingredients Available', value: totalVarieties ? `${totalVarieties} items` : '...', color: 'text-purple-600', bg: 'bg-purple-100', icon: '🧑‍🍳' },
        ].map((card, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="glass-panel p-6 rounded-2xl flex items-center justify-between"
          >
            <div>
              <p className="text-gray-500 text-sm font-medium">{card.label}</p>
              <p className={`text-xl font-bold mt-1 ${card.color}`}>{card.value}</p>
            </div>
            <div className={`w-12 h-12 ${card.bg} rounded-full flex items-center justify-center text-2xl`}>
              {card.icon}
            </div>
          </motion.div>
        ))}
      </div>

      {/* ============================================================ */}
      {/* POPULAR PICKS SECTION */}
      {/* ============================================================ */}
      <PopularPizzas />

      {/* ============================================================ */}
      {/* PIZZA VARIETIES SECTION */}
      {/* ============================================================ */}
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="mb-12"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <span>🍕</span> Available Ingredients
            </h2>
            <p className="text-sm text-gray-500 mt-1">Browse all fresh ingredients available today</p>
          </div>
          <Link
            to="/build-pizza"
            className="text-orange-500 hover:text-orange-600 text-sm font-bold flex items-center gap-1 transition-colors"
          >
            Start Building →
          </Link>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {Object.entries(CATEGORY_CONFIG).map(([key, cfg]) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`px-4 py-2 rounded-full text-sm font-bold transition-all flex items-center gap-2 border ${
                activeTab === key
                  ? `bg-gradient-to-r ${cfg.color} text-white border-transparent shadow-md`
                  : `${cfg.bg} ${cfg.border} text-gray-700 hover:shadow-sm`
              }`}
            >
              <span>{cfg.icon}</span>
              {cfg.label}
              <span className={`px-1.5 py-0.5 rounded-full text-xs font-black ${
                activeTab === key ? 'bg-white/20' : 'bg-white border border-gray-200'
              }`}>
                {categoryItems[key].length}
              </span>
            </button>
          ))}
        </div>

        {/* Ingredient Cards Grid */}
        {ingredientsLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-28 bg-gray-200 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : categoryItems[activeTab].length === 0 ? (
          <div className="glass-panel p-10 rounded-2xl text-center">
            <p className="text-4xl mb-3">😕</p>
            <p className="text-gray-500 font-medium">No {CATEGORY_CONFIG[activeTab].label} available right now</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {categoryItems[activeTab].map((item, i) => {
              const cfg = CATEGORY_CONFIG[activeTab];
              return (
                <motion.div
                  key={item._id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.04 }}
                  className={`glass-panel p-4 rounded-2xl border ${cfg.border} hover:shadow-lg transition-all group cursor-default`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl mb-3 bg-gradient-to-br ${cfg.color} text-white shadow-sm`}>
                    {cfg.icon}
                  </div>
                  <p className="font-bold text-gray-800 text-sm leading-tight">{item.name}</p>
                  <p className="text-orange-500 font-bold text-sm mt-1">+₹{item.price}</p>
                  <div className="mt-2 flex items-center gap-1">
                    <span className="w-2 h-2 bg-green-400 rounded-full" />
                    <span className="text-xs text-gray-500">In stock</span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* CTA Banner */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-6 p-6 rounded-2xl bg-gradient-to-r from-orange-500 to-red-500 text-white flex flex-col sm:flex-row items-center justify-between gap-4"
        >
          <div>
            <p className="font-bold text-lg">Ready to build your custom pizza?</p>
            <p className="text-white/80 text-sm">Mix and match {totalVarieties} fresh ingredients for your perfect pie.</p>
          </div>
          <Link
            to="/build-pizza"
            className="shrink-0 px-6 py-3 bg-white text-orange-600 font-bold rounded-xl shadow hover:shadow-lg transition-all hover:-translate-y-0.5"
          >
            Build Now 🍕
          </Link>
        </motion.div>
      </motion.section>

      {/* ============================================================ */}
      {/* RECENT ORDERS */}
      {/* ============================================================ */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <span>📦</span> Recent Orders
          </h2>
          {recentOrders.length > 0 && (
            <Link to="/orders" className="text-orange-500 hover:text-orange-600 text-sm font-bold transition-colors">
              View All →
            </Link>
          )}
        </div>

        {ordersLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-gray-200 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : recentOrders.length > 0 ? (
          <div className="space-y-4">
            {recentOrders.map((order, i) => {
              const sc = statusConfig[order.status] || statusConfig['Order Received'];
              const statuses = ['Order Received', 'In Kitchen', 'Sent To Delivery', 'Delivered'];
              return (
                <motion.div
                  key={order._id}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="glass-panel p-5 rounded-2xl flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center text-2xl shrink-0">
                      🍕
                    </div>
                    <div>
                      <p className="font-bold text-gray-800">Order #{order._id.toString().slice(-6).toUpperCase()}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
                      <p className="text-xs text-gray-600 mt-1">{order.items.map(i => `${i.quantity}× ${i.pizzaName}`).join(', ')}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-5 sm:shrink-0">
                    {/* Mini progress */}
                    <div className="hidden sm:flex items-center gap-1">
                      {statuses.map((s, idx) => (
                        <div key={s} className="flex items-center">
                          <div className={`w-2.5 h-2.5 rounded-full transition-all ${
                            idx <= sc.step ? 'bg-orange-500' : 'bg-gray-200'
                          }`} />
                          {idx < statuses.length - 1 && (
                            <div className={`w-6 h-0.5 ${idx < sc.step ? 'bg-orange-500' : 'bg-gray-200'}`} />
                          )}
                        </div>
                      ))}
                    </div>
                    <div className="text-right">
                      <p className="font-extrabold text-gray-800">₹{order.totalAmount}</p>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold mt-1 inline-block ${sc.color}`}>
                        {order.status}
                      </span>
                    </div>
                    <Link
                      to="/orders"
                      className="px-3 py-1.5 bg-orange-50 text-orange-600 border border-orange-100 rounded-lg text-xs font-bold hover:bg-orange-100 transition-colors"
                    >
                      Track
                    </Link>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="glass-panel p-12 rounded-2xl text-center">
            <div className="text-5xl mb-4">🍕</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">No orders yet</h3>
            <p className="text-gray-500 mb-6">You haven't ordered any pizzas yet. Let's change that!</p>
            <Link
              to="/build-pizza"
              className="inline-block px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold rounded-xl shadow hover:shadow-lg transition-all"
            >
              Build Your First Pizza
            </Link>
          </div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
