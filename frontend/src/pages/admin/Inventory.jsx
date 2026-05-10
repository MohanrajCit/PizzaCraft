import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchInventory, updateInventoryItem } from '../../redux/slices/inventorySlice';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const CATEGORIES = ['base', 'sauce', 'cheese', 'veggie', 'meat'];
const CATEGORY_CONFIG = {
  base: { icon: '🥖', color: 'from-amber-400 to-orange-500', bg: 'bg-amber-50', border: 'border-t-amber-500' },
  sauce: { icon: '🍅', color: 'from-red-400 to-rose-500', bg: 'bg-red-50', border: 'border-t-red-500' },
  cheese: { icon: '🧀', color: 'from-yellow-400 to-amber-500', bg: 'bg-yellow-50', border: 'border-t-yellow-500' },
  veggie: { icon: '🥗', color: 'from-green-400 to-emerald-500', bg: 'bg-green-50', border: 'border-t-green-500' },
  meat: { icon: '🥩', color: 'from-rose-400 to-red-600', bg: 'bg-rose-50', border: 'border-t-rose-500' },
};

const defaultForm = { name: '', category: 'base', quantity: '', threshold: 10, price: '', unit: 'pieces' };

const Inventory = () => {
  const dispatch = useDispatch();
  const { items, loading } = useSelector((state) => state.inventory);
  const [filter, setFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(defaultForm);
  const [submitting, setSubmitting] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [inlineQty, setInlineQty] = useState({});

  useEffect(() => {
    dispatch(fetchInventory());
  }, [dispatch]);

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // Add new item
  const handleAddItem = async (e) => {
    e.preventDefault();
    if (!form.name || !form.quantity || !form.price) return toast.error('Name, quantity, and price are required');
    setSubmitting(true);
    try {
      await api.post('/inventory', {
        name: form.name,
        category: form.category,
        quantity: Number(form.quantity),
        threshold: Number(form.threshold),
        price: Number(form.price),
        unit: form.unit,
      });
      toast.success(`${form.name} added to inventory`);
      dispatch(fetchInventory());
      setShowAddModal(false);
      setForm(defaultForm);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add item');
    } finally {
      setSubmitting(false);
    }
  };

  // Open edit modal
  const openEdit = (item) => {
    setEditItem(item);
    setForm({
      name: item.name,
      category: item.category,
      quantity: item.quantity,
      threshold: item.threshold,
      price: item.price,
      unit: item.unit,
    });
    setShowEditModal(true);
  };

  // Save edit
  const handleEditSave = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await dispatch(updateInventoryItem({
        id: editItem._id,
        data: {
          name: form.name,
          quantity: Number(form.quantity),
          threshold: Number(form.threshold),
          price: Number(form.price),
          unit: form.unit,
        },
      })).unwrap();
      setShowEditModal(false);
    } catch (_) {}
    finally { setSubmitting(false); }
  };

  // Delete item
  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}" from inventory? This cannot be undone.`)) return;
    try {
      await api.delete(`/inventory/${id}`);
      toast.success(`${name} removed from inventory`);
      dispatch(fetchInventory());
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete item');
    }
  };

  // Quick stock adjust (inline)
  const handleQuickAdjust = (id, currentQty, amount) => {
    const newQty = Math.max(0, currentQty + amount);
    dispatch(updateInventoryItem({ id, data: { quantity: newQty } }));
  };

  // Set stock directly
  const handleSetStock = async (id, qty) => {
    const newQty = parseInt(qty, 10);
    if (isNaN(newQty) || newQty < 0) return;
    await dispatch(updateInventoryItem({ id, data: { quantity: newQty } })).unwrap();
  };

  // Toggle availability
  const handleToggleAvailable = async (id, current) => {
    await dispatch(updateInventoryItem({ id, data: { isAvailable: !current } })).unwrap();
  };

  // Seed
  const handleSeed = async () => {
    if (!window.confirm('This will seed the inventory with default items. Continue?')) return;
    setSeeding(true);
    try {
      const res = await api.post('/inventory/seed');
      toast.success(res.data.message);
      dispatch(fetchInventory());
    } catch (err) {
      toast.error(err.response?.data?.message || 'Seeding failed');
    } finally {
      setSeeding(false);
    }
  };

  const filteredItems = items.filter((item) => {
    if (filter === 'all') return true;
    if (filter === 'low') return item.quantity <= item.threshold;
    return item.category === filter;
  });

  const lowStockCount = items.filter((i) => i.quantity <= i.threshold).length;
  const totalValue = items.reduce((acc, i) => acc + i.quantity * i.price, 0);

  // Modal form fields shared between add/edit
  const ModalForm = ({ onSubmit, title, submitLabel, showCategory = true }) => (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Item Name *</label>
          <input name="name" value={form.name} onChange={handleFormChange} required
            placeholder="e.g. Thin Crust" className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-orange-500 outline-none" />
        </div>
        {showCategory && (
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
            <select name="category" value={form.category} onChange={handleFormChange}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-orange-500 outline-none">
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{CATEGORY_CONFIG[c]?.icon} {c.charAt(0).toUpperCase() + c.slice(1)}</option>
              ))}
            </select>
          </div>
        )}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Quantity *</label>
          <input name="quantity" type="number" min="0" value={form.quantity} onChange={handleFormChange} required
            placeholder="e.g. 100" className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-orange-500 outline-none" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Threshold</label>
          <input name="threshold" type="number" min="0" value={form.threshold} onChange={handleFormChange}
            placeholder="e.g. 20" className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-orange-500 outline-none" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹) *</label>
          <input name="price" type="number" min="0" value={form.price} onChange={handleFormChange} required
            placeholder="e.g. 80" className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-orange-500 outline-none" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Unit</label>
          <select name="unit" value={form.unit} onChange={handleFormChange}
            className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-orange-500 outline-none">
            {['pieces', 'portions', 'grams', 'ml', 'kg'].map((u) => (
              <option key={u} value={u}>{u}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={submitting}
          className="flex-1 py-2.5 bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold rounded-xl hover:shadow-lg transition-all disabled:opacity-50">
          {submitting ? 'Saving...' : submitLabel}
        </button>
        <button type="button" onClick={() => { setShowAddModal(false); setShowEditModal(false); }}
          className="flex-1 py-2.5 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition-all">
          Cancel
        </button>
      </div>
    </form>
  );

  if (loading && items.length === 0) return (
    <div className="flex flex-col items-center justify-center min-h-[50vh]">
      <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mb-4" />
      <p className="text-gray-500 font-medium">Loading inventory...</p>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
            <span>📦</span> Inventory Management
          </h1>
          <p className="text-sm text-gray-500 mt-1">Manage all pizza ingredients and stock levels</p>
        </div>
        <div className="flex gap-3">
          {items.length === 0 && (
            <button onClick={handleSeed} disabled={seeding}
              className="px-4 py-2 bg-purple-500 text-white font-bold rounded-xl hover:bg-purple-600 transition-colors text-sm disabled:opacity-50">
              {seeding ? 'Seeding...' : '🌱 Seed Data'}
            </button>
          )}
          <motion.button
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            onClick={() => { setForm(defaultForm); setShowAddModal(true); }}
            className="px-5 py-2.5 bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold rounded-xl shadow hover:shadow-lg transition-all flex items-center gap-2"
          >
            + Add Item
          </motion.button>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Items', value: items.length, icon: '📦', color: 'text-gray-800' },
          { label: 'Low Stock Alerts', value: lowStockCount, icon: '⚠️', color: lowStockCount > 0 ? 'text-red-600' : 'text-green-600' },
          { label: 'Categories', value: CATEGORIES.length, icon: '🏷️', color: 'text-blue-600' },
          { label: 'Stock Value', value: `₹${totalValue.toLocaleString()}`, icon: '💰', color: 'text-orange-600' },
        ].map((kpi, i) => (
          <div key={i} className="glass-panel p-4 rounded-2xl">
            <p className="text-sm text-gray-500 font-medium">{kpi.label}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xl">{kpi.icon}</span>
              <span className={`text-2xl font-extrabold ${kpi.color}`}>{kpi.value}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2 mb-8">
        {['all', 'low', ...CATEGORIES].map((cat) => (
          <button key={cat} onClick={() => setFilter(cat)}
            className={`px-4 py-2 rounded-full text-sm font-bold capitalize transition-all flex items-center gap-1.5 ${
              filter === cat
                ? 'bg-gray-800 text-white shadow-md'
                : cat === 'low' && lowStockCount > 0
                ? 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200'
                : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
            }`}
          >
            {cat !== 'all' && cat !== 'low' && <span>{CATEGORY_CONFIG[cat]?.icon}</span>}
            {cat === 'low' ? `⚠️ Low Stock ${lowStockCount > 0 ? `(${lowStockCount})` : ''}` : cat}
          </button>
        ))}
      </div>

      {/* Items Grid */}
      {filteredItems.length === 0 ? (
        <div className="glass-panel p-16 rounded-2xl text-center">
          <p className="text-5xl mb-4">🗂️</p>
          <p className="text-gray-500 font-medium text-lg">No items found</p>
          <p className="text-gray-400 text-sm mt-1">Try a different filter or add a new item</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          <AnimatePresence>
            {filteredItems.map((item) => {
              const isLow = item.quantity <= item.threshold;
              const cfg = CATEGORY_CONFIG[item.category] || CATEGORY_CONFIG.base;
              const pct = Math.min(100, (item.quantity / Math.max(item.threshold * 3, 1)) * 100);

              return (
                <motion.div
                  key={item._id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className={`glass-panel p-5 rounded-2xl shadow-sm border-t-4 transition-all hover:shadow-md ${
                    isLow ? 'border-t-red-500' : cfg.border
                  } ${!item.isAvailable ? 'opacity-60' : ''}`}
                >
                  {/* Top row */}
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-2.5">
                      <span className={`w-9 h-9 rounded-lg bg-gradient-to-br ${cfg.color} flex items-center justify-center text-lg`}>
                        {cfg.icon}
                      </span>
                      <div>
                        <h3 className="font-bold text-gray-800 text-sm leading-tight">{item.name}</h3>
                        <p className="text-xs text-gray-500 capitalize">{item.category} • ₹{item.price}</p>
                      </div>
                    </div>
                    {isLow && (
                      <span className="text-red-500 text-lg animate-pulse" title="Low stock">⚠️</span>
                    )}
                  </div>

                  {/* Stock display */}
                  <div className="mb-3">
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>Stock: <strong className={isLow ? 'text-red-600' : 'text-gray-800'}>{item.quantity}</strong> {item.unit}</span>
                      <span>Min: {item.threshold}</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all duration-500 ${isLow ? 'bg-red-500' : 'bg-green-500'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {/* Inline set stock */}
                  <div className="mb-3">
                    <div className="flex items-center bg-gray-50 rounded-xl border border-gray-200 overflow-hidden">
                      <button onClick={() => handleQuickAdjust(item._id, item.quantity, -10)}
                        className="px-3 py-2 text-gray-600 hover:bg-red-50 hover:text-red-600 font-bold text-sm transition-colors">
                        -10
                      </button>
                      <input
                        type="number" min="0"
                        value={inlineQty[item._id] !== undefined ? inlineQty[item._id] : item.quantity}
                        onChange={(e) => setInlineQty({ ...inlineQty, [item._id]: e.target.value })}
                        onBlur={(e) => {
                          handleSetStock(item._id, e.target.value);
                          setInlineQty((prev) => { const n = { ...prev }; delete n[item._id]; return n; });
                        }}
                        className="flex-1 text-center font-bold text-gray-800 bg-transparent outline-none py-2 text-sm w-0"
                      />
                      <button onClick={() => handleQuickAdjust(item._id, item.quantity, 10)}
                        className="px-3 py-2 text-gray-600 hover:bg-green-50 hover:text-green-600 font-bold text-sm transition-colors">
                        +10
                      </button>
                      <button onClick={() => handleQuickAdjust(item._id, item.quantity, 50)}
                        className="px-3 py-2 text-orange-600 hover:bg-orange-50 font-bold text-sm transition-colors border-l border-gray-200">
                        +50
                      </button>
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleToggleAvailable(item._id, item.isAvailable)}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        item.isAvailable
                          ? 'bg-green-50 text-green-700 hover:bg-green-100 border border-green-200'
                          : 'bg-gray-100 text-gray-500 hover:bg-gray-200 border border-gray-200'
                      }`}
                    >
                      {item.isAvailable ? '✓ Available' : '✗ Disabled'}
                    </button>
                    <button onClick={() => openEdit(item)}
                      className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-xs font-bold hover:bg-blue-100 border border-blue-200 transition-all">
                      ✏️
                    </button>
                    <button onClick={() => handleDelete(item._id, item.name)}
                      className="px-3 py-1.5 bg-red-50 text-red-600 rounded-lg text-xs font-bold hover:bg-red-100 border border-red-200 transition-all">
                      🗑️
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* ============================================================ */}
      {/* ADD MODAL */}
      {/* ============================================================ */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={(e) => e.target === e.currentTarget && setShowAddModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-lg"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-800">➕ Add Inventory Item</h2>
                <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600 text-2xl">✕</button>
              </div>
              <ModalForm onSubmit={handleAddItem} title="Add Item" submitLabel="Add to Inventory" showCategory={true} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ============================================================ */}
      {/* EDIT MODAL */}
      {/* ============================================================ */}
      <AnimatePresence>
        {showEditModal && editItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={(e) => e.target === e.currentTarget && setShowEditModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-lg"
            >
              <div className="flex justify-between items-center mb-2">
                <h2 className="text-xl font-bold text-gray-800">✏️ Edit Item</h2>
                <button onClick={() => setShowEditModal(false)} className="text-gray-400 hover:text-gray-600 text-2xl">✕</button>
              </div>
              <p className="text-sm text-gray-500 mb-6">Editing: <strong>{editItem.name}</strong></p>
              <ModalForm onSubmit={handleEditSave} title="Edit Item" submitLabel="Save Changes" showCategory={false} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Inventory;
