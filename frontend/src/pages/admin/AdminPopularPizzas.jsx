import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../../api/axios';

const AdminPopularPizzas = () => {
  const [pizzas, setPizzas] = useState([]);
  const [ingredients, setIngredients] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    image: '',
    size: 'medium',
    base: '',
    sauce: '',
    cheese: '',
    veggies: [],
    meats: [],
    price: '',
    rating: 4.5,
    isVeg: true,
    isPopular: true
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [pizzaRes, ingRes] = await Promise.all([
        api.get('/popular-pizzas'),
        api.get('/pizzas/ingredients')
      ]);
      setPizzas(pizzaRes.data.pizzas);
      setIngredients(ingRes.data.ingredients);
    } catch (err) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleMultiSelect = (category, id) => {
    setFormData((prev) => {
      const arr = prev[category];
      if (arr.includes(id)) {
        return { ...prev, [category]: arr.filter(i => i !== id) };
      } else {
        return { ...prev, [category]: [...arr, id] };
      }
    });
  };

  const calculateAutoPrice = () => {
    if (!ingredients) return;
    let total = 0;
    if (formData.base) { const b = ingredients.bases.find(i => i._id === formData.base); if(b) total += b.price; }
    if (formData.sauce) { const s = ingredients.sauces.find(i => i._id === formData.sauce); if(s) total += s.price; }
    if (formData.cheese) { const c = ingredients.cheeses.find(i => i._id === formData.cheese); if(c) total += c.price; }
    
    formData.veggies.forEach(vid => {
      const v = ingredients.veggies.find(i => i._id === vid);
      if(v) total += v.price;
    });
    formData.meats.forEach(mid => {
      const m = ingredients.meats.find(i => i._id === mid);
      if(m) total += m.price;
    });

    const mult = formData.size === 'small' ? 0.8 : formData.size === 'large' ? 1.3 : 1;
    total = Math.round(total * mult);
    setFormData(prev => ({ ...prev, price: total }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.base || !formData.sauce || !formData.cheese) {
      toast.error('Base, sauce, and cheese are required');
      return;
    }
    try {
      if (editingId) {
        await api.put(`/popular-pizzas/${editingId}`, formData);
        toast.success('Pizza updated successfully');
      } else {
        await api.post('/popular-pizzas', formData);
        toast.success('Pizza created successfully');
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const handleEdit = (pizza) => {
    setEditingId(pizza._id);
    setFormData({
      name: pizza.name,
      description: pizza.description,
      image: pizza.image,
      size: pizza.size,
      base: pizza.base?._id || '',
      sauce: pizza.sauce?._id || '',
      cheese: pizza.cheese?._id || '',
      veggies: pizza.veggies.map(v => v._id),
      meats: pizza.meats.map(m => m._id),
      price: pizza.price,
      rating: pizza.rating,
      isVeg: pizza.isVeg,
      isPopular: pizza.isPopular
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this pizza?')) return;
    try {
      await api.delete(`/popular-pizzas/${id}`);
      toast.success('Pizza deleted');
      fetchData();
    } catch (err) {
      toast.error('Failed to delete pizza');
    }
  };

  const openNewModal = () => {
    setEditingId(null);
    setFormData({
      name: '', description: '', image: '', size: 'medium',
      base: '', sauce: '', cheese: '', veggies: [], meats: [],
      price: '', rating: 4.5, isVeg: true, isPopular: true
    });
    setIsModalOpen(true);
  };

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <div className="p-4 md:p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Popular Pizzas</h1>
          <p className="text-gray-500">Manage signature pizzas displayed on user dashboard</p>
        </div>
        <button
          onClick={openNewModal}
          className="bg-orange-500 text-white px-6 py-3 rounded-xl font-bold shadow hover:bg-orange-600 transition-colors"
        >
          + Add Pizza
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {pizzas.map(pizza => (
          <div key={pizza._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
            <div className="h-48 w-full relative bg-gray-50 flex items-center justify-center p-4">
              <img src={pizza.image} alt={pizza.name} className="w-full h-full object-contain drop-shadow-lg" />
              {!pizza.isPopular && (
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center text-white font-bold backdrop-blur-sm">
                  Hidden
                </div>
              )}
            </div>
            <div className="p-5 flex-grow flex flex-col">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-lg">{pizza.name}</h3>
                <span className="font-black text-orange-600">₹{pizza.price}</span>
              </div>
              <p className="text-sm text-gray-500 line-clamp-2 mb-4">{pizza.description}</p>
              
              <div className="mt-auto flex gap-2">
                <button onClick={() => handleEdit(pizza)} className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg font-bold hover:bg-gray-200">
                  Edit
                </button>
                <button onClick={() => handleDelete(pizza._id)} className="flex-1 bg-red-50 text-red-600 py-2 rounded-lg font-bold hover:bg-red-100">
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
              onClick={() => setIsModalOpen(false)}
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl relative z-10 max-h-[90vh] overflow-y-auto"
            >
              <form onSubmit={handleSubmit} className="p-8">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-800">{editingId ? 'Edit Pizza' : 'Create Popular Pizza'}</h2>
                  <button type="button" onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Left Col: Basics */}
                  <div className="space-y-5">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">Name</label>
                      <input type="text" name="name" value={formData.name} onChange={handleInputChange} required className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">Description</label>
                      <textarea name="description" value={formData.description} onChange={handleInputChange} rows={3} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">Image URL</label>
                      <input type="url" name="image" value={formData.image} onChange={handleInputChange} required className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none" />
                      <p className="text-xs text-gray-500 mt-1">Provide a transparent PNG URL or high-quality Unsplash image</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Rating</label>
                        <input type="number" step="0.1" max="5" name="rating" value={formData.rating} onChange={handleInputChange} className="w-full px-4 py-3 rounded-xl border border-gray-200" />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Base Size</label>
                        <select name="size" value={formData.size} onChange={handleInputChange} className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white">
                          <option value="small">Small</option>
                          <option value="medium">Medium</option>
                          <option value="large">Large</option>
                        </select>
                      </div>
                    </div>
                    <div className="flex gap-6">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" name="isVeg" checked={formData.isVeg} onChange={handleInputChange} className="w-5 h-5 text-orange-500 rounded focus:ring-orange-500" />
                        <span className="font-bold text-gray-700">Is Vegetarian</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" name="isPopular" checked={formData.isPopular} onChange={handleInputChange} className="w-5 h-5 text-orange-500 rounded focus:ring-orange-500" />
                        <span className="font-bold text-gray-700">Visible on Dashboard</span>
                      </label>
                    </div>
                    <div className="pt-4 border-t border-gray-100">
                      <label className="block text-sm font-bold text-gray-700 mb-1">Final Price (₹)</label>
                      <div className="flex gap-3">
                        <input type="number" name="price" value={formData.price} onChange={handleInputChange} required className="flex-1 px-4 py-3 rounded-xl border border-gray-200 focus:border-orange-500 font-bold text-lg text-orange-600 outline-none" />
                        <button type="button" onClick={calculateAutoPrice} className="px-4 py-3 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 whitespace-nowrap">
                          Auto Calculate
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Right Col: Ingredients */}
                  <div className="space-y-5 bg-gray-50 p-6 rounded-2xl border border-gray-100">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Base Crust *</label>
                      <div className="grid grid-cols-2 gap-2">
                        {ingredients?.bases.map(b => (
                          <div key={b._id} onClick={() => setFormData(p => ({ ...p, base: b._id }))} className={`p-2 rounded-lg cursor-pointer border text-sm ${formData.base === b._id ? 'bg-orange-50 border-orange-500 text-orange-700 font-bold' : 'bg-white border-gray-200'}`}>
                            {b.name}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Sauce *</label>
                      <div className="grid grid-cols-2 gap-2">
                        {ingredients?.sauces.map(s => (
                          <div key={s._id} onClick={() => setFormData(p => ({ ...p, sauce: s._id }))} className={`p-2 rounded-lg cursor-pointer border text-sm ${formData.sauce === s._id ? 'bg-orange-50 border-orange-500 text-orange-700 font-bold' : 'bg-white border-gray-200'}`}>
                            {s.name}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Cheese *</label>
                      <div className="grid grid-cols-2 gap-2">
                        {ingredients?.cheeses.map(c => (
                          <div key={c._id} onClick={() => setFormData(p => ({ ...p, cheese: c._id }))} className={`p-2 rounded-lg cursor-pointer border text-sm ${formData.cheese === c._id ? 'bg-orange-50 border-orange-500 text-orange-700 font-bold' : 'bg-white border-gray-200'}`}>
                            {c.name}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Veggies</label>
                      <div className="flex flex-wrap gap-2">
                        {ingredients?.veggies.map(v => (
                          <div key={v._id} onClick={() => handleMultiSelect('veggies', v._id)} className={`px-3 py-1.5 rounded-full cursor-pointer border text-xs font-medium ${formData.veggies.includes(v._id) ? 'bg-green-50 border-green-500 text-green-700 font-bold' : 'bg-white border-gray-200'}`}>
                            {v.name}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Meats</label>
                      <div className="flex flex-wrap gap-2">
                        {ingredients?.meats.map(m => (
                          <div key={m._id} onClick={() => handleMultiSelect('meats', m._id)} className={`px-3 py-1.5 rounded-full cursor-pointer border text-xs font-medium ${formData.meats.includes(m._id) ? 'bg-red-50 border-red-500 text-red-700 font-bold' : 'bg-white border-gray-200'}`}>
                            {m.name}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex justify-end gap-3 pt-6 border-t border-gray-100">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-3 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200">
                    Cancel
                  </button>
                  <button type="submit" className="px-8 py-3 bg-orange-500 text-white font-bold rounded-xl hover:bg-orange-600 shadow-lg shadow-orange-500/30">
                    {editingId ? 'Update Pizza' : 'Create Pizza'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminPopularPizzas;
