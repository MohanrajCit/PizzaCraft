import { useEffect, useState, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../../api/axios';

const statusColors = {
  'Order Received': 'bg-orange-100 text-orange-700',
  'In Kitchen': 'bg-yellow-100 text-yellow-700',
  'Sent To Delivery': 'bg-blue-100 text-blue-700',
  'Delivered': 'bg-green-100 text-green-700',
};

const AdminDashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const [analytics, setAnalytics] = useState(null);
  const [revenueData, setRevenueData] = useState(null);
  const [revenueError, setRevenueError] = useState(false);
  const [lowStock, setLowStock] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [analyticsRes, lowStockRes, revenueRes] = await Promise.allSettled([
          api.get('/orders/admin/analytics'),
          api.get('/inventory/low-stock'),
          api.get('/admin/analytics/revenue'),
        ]);

        if (analyticsRes.status === 'fulfilled') {
          setAnalytics(analyticsRes.value.data.analytics);
        } else {
          setAnalytics(null);
        }
        
        if (lowStockRes.status === 'fulfilled') {
          setLowStock(lowStockRes.value.data.items);
        }
        
        if (revenueRes.status === 'fulfilled') {
          setRevenueData(revenueRes.value.data);
          setRevenueError(false);
        } else {
          setRevenueData([]);
          setRevenueError(true);
        }

      } catch (err) {
        console.error('Failed to fetch admin dashboard data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const revenueStats = useMemo(() => {
    if (!revenueData || revenueData.length === 0) return { totalRevenue: 0, totalOrders: 0, avgOrderValue: 0 };
    const totalRev = revenueData.reduce((acc, curr) => acc + curr.revenue, 0);
    const totalOrd = revenueData.reduce((acc, curr) => acc + curr.count, 0);
    const avgVal = totalOrd > 0 ? (totalRev / totalOrd).toFixed(2) : 0;
    return { totalRevenue: totalRev, totalOrders: totalOrd, avgOrderValue: avgVal };
  }, [revenueData]);

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[50vh]">
      <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mb-4" />
      <p className="text-gray-500 font-medium">Loading dashboard...</p>
    </div>
  );

  if (!analytics) return (
    <div className="text-center py-20">
      <p className="text-5xl mb-4">⚠️</p>
      <p className="text-red-500 font-bold text-xl">Failed to load dashboard analytics</p>
    </div>
  );

  const kpis = [
    {
      label: 'Total Revenue',
      value: `₹${analytics.totalRevenue.toLocaleString('en-IN')}`,
      icon: '💰',
      gradient: 'from-orange-500 to-red-500',
      text: 'text-white',
    },
    {
      label: 'Total Orders',
      value: analytics.totalOrders,
      icon: '📦',
      gradient: 'from-slate-700 to-slate-900',
      text: 'text-white',
    },
    {
      label: 'In Kitchen',
      value: analytics.statusBreakdown.find((s) => s._id === 'In Kitchen')?.count || 0,
      icon: '👨‍🍳',
      gradient: 'from-yellow-400 to-amber-500',
      text: 'text-white',
    },
    {
      label: 'Out for Delivery',
      value: analytics.statusBreakdown.find((s) => s._id === 'Sent To Delivery')?.count || 0,
      icon: '🛵',
      gradient: 'from-blue-500 to-indigo-600',
      text: 'text-white',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto pb-12">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
            <span>🛡️</span> Admin Dashboard
          </h1>
          <p className="text-sm text-gray-500 mt-1">Welcome back, <strong>{user?.name}</strong></p>
        </div>
        <div className="flex gap-3 flex-wrap">
          <Link to="/admin/popular-pizzas"
            className="px-5 py-2.5 bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold rounded-xl shadow hover:shadow-lg transition-all text-sm">
            Popular Picks →
          </Link>
          <Link to="/admin/orders"
            className="px-5 py-2.5 bg-white text-gray-700 font-bold rounded-xl border border-gray-200 hover:bg-gray-50 shadow-sm transition-all text-sm">
            Manage Orders →
          </Link>
          <Link to="/admin/inventory"
            className="px-5 py-2.5 bg-white text-gray-700 font-bold rounded-xl border border-gray-200 hover:bg-gray-50 shadow-sm transition-all text-sm">
            Inventory →
          </Link>
        </div>
      </motion.div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {kpis.map((kpi, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            className={`p-6 rounded-2xl bg-gradient-to-br ${kpi.gradient} shadow-lg`}
          >
            <div className="flex items-center justify-between mb-3">
              <p className={`font-medium text-sm ${kpi.text} opacity-80`}>{kpi.label}</p>
              <span className="text-2xl">{kpi.icon}</span>
            </div>
            <h2 className={`text-3xl font-extrabold ${kpi.text}`}>{kpi.value}</h2>
          </motion.div>
        ))}
      </div>

      {/* Low Stock Alert Banner */}
      {lowStock.length > 0 && (
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          className="mb-8 p-5 bg-red-50 border border-red-200 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3">
            <span className="text-2xl animate-bounce">⚠️</span>
            <div>
              <p className="font-bold text-red-700">
                {lowStock.length} ingredient{lowStock.length > 1 ? 's' : ''} running low on stock!
              </p>
              <p className="text-sm text-red-500 mt-0.5">
                {lowStock.slice(0, 3).map((i) => i.name).join(', ')}
                {lowStock.length > 3 ? ` +${lowStock.length - 3} more` : ''}
              </p>
            </div>
          </div>
          <Link to="/admin/inventory?filter=low"
            className="shrink-0 px-4 py-2 bg-red-600 text-white font-bold rounded-xl text-sm hover:bg-red-700 transition-colors shadow">
            Restock Now
          </Link>
        </motion.div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders Table */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-5">
            <h3 className="text-lg font-bold text-gray-800">Recent Orders</h3>
            <Link to="/admin/orders" className="text-orange-500 hover:text-orange-600 font-bold text-sm transition-colors">
              View All →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-gray-500 text-xs uppercase tracking-wider border-b border-gray-100">
                  <th className="pb-3 font-semibold">Order ID</th>
                  <th className="pb-3 font-semibold">Customer</th>
                  <th className="pb-3 font-semibold">Amount</th>
                  <th className="pb-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="text-sm divide-y divide-gray-50">
                {analytics.recentOrders.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="py-8 text-center text-gray-400">No orders yet</td>
                  </tr>
                ) : (
                  analytics.recentOrders.map((order) => (
                    <tr key={order._id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="py-3 text-gray-600 font-mono">#{order._id.toString().slice(-6).toUpperCase()}</td>
                      <td className="py-3 font-semibold text-gray-800">{order.user?.name || 'Unknown'}</td>
                      <td className="py-3 font-bold text-gray-800">₹{order.totalAmount}</td>
                      <td className="py-3">
                        <span className={`px-2 py-1 rounded-lg text-xs font-bold ${statusColors[order.status] || 'bg-gray-100 text-gray-600'}`}>
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Status Breakdown */}
          <div className="glass-panel p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-800 mb-5">Order Status Breakdown</h3>
            <div className="space-y-4">
              {analytics.statusBreakdown.length === 0 ? (
                <p className="text-gray-400 text-sm text-center py-4">No order data yet</p>
              ) : (
                analytics.statusBreakdown.map((status) => {
                  const pct = analytics.totalOrders > 0
                    ? ((status.count / analytics.totalOrders) * 100).toFixed(1)
                    : 0;
                  const colorMap = {
                    'Delivered': 'bg-green-500',
                    'Sent To Delivery': 'bg-blue-500',
                    'In Kitchen': 'bg-yellow-500',
                    'Order Received': 'bg-orange-500',
                  };
                  return (
                    <div key={status._id}>
                      <div className="flex justify-between text-sm font-medium mb-1.5">
                        <span className="text-gray-700">{status._id}</span>
                        <span className="text-gray-500">{status.count} ({pct}%)</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2">
                        <div
                          className={`${colorMap[status._id] || 'bg-gray-400'} h-2 rounded-full transition-all duration-700`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Low Stock Summary Widget */}
          <div className="glass-panel p-6 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-800">
                Low Stock Items
                {lowStock.length > 0 && (
                  <span className="ml-2 px-2 py-0.5 bg-red-100 text-red-600 text-xs font-bold rounded-full">
                    {lowStock.length}
                  </span>
                )}
              </h3>
              <Link to="/admin/inventory" className="text-xs text-orange-500 hover:text-orange-600 font-bold">
                Manage →
              </Link>
            </div>
            {lowStock.length === 0 ? (
              <div className="text-center py-4">
                <p className="text-2xl mb-2">✅</p>
                <p className="text-sm text-green-600 font-medium">All stock levels are healthy!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {lowStock.slice(0, 5).map((item) => (
                  <div key={item._id} className="flex items-center justify-between bg-red-50 px-3 py-2 rounded-xl border border-red-100">
                    <div>
                      <p className="text-sm font-bold text-gray-800">{item.name}</p>
                      <p className="text-xs text-gray-500 capitalize">{item.category}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-extrabold text-red-600">{item.quantity}</span>
                      <span className="text-xs text-gray-400">/{item.threshold}</span>
                      <p className="text-xs text-gray-400">{item.unit}</p>
                    </div>
                  </div>
                ))}
                {lowStock.length > 5 && (
                  <p className="text-xs text-center text-gray-400 font-medium">
                    +{lowStock.length - 5} more items need restocking
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Revenue Analytics Section */}
      <div className="mt-6 glass-panel p-6 rounded-2xl shadow-sm border border-gray-100 bg-gradient-to-br from-white to-orange-50/30">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-gray-800">Revenue — Last 7 Days</h3>
          {revenueError && (
            <span className="text-xs px-2 py-1 bg-red-100 text-red-600 rounded-md font-semibold">
              Unable to load analytics
            </span>
          )}
        </div>

        {/* Summary Stats */}
        {!revenueError && revenueData && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div className="bg-white p-4 rounded-xl shadow-sm border border-orange-100/50">
              <p className="text-sm text-gray-500 font-medium mb-1">Total Revenue</p>
              <p className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-red-600">
                ₹{revenueStats.totalRevenue.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="bg-white p-4 rounded-xl shadow-sm border border-orange-100/50">
              <p className="text-sm text-gray-500 font-medium mb-1">Total Orders</p>
              <p className="text-2xl font-black text-gray-800">
                {revenueStats.totalOrders}
              </p>
            </div>
            <div className="bg-white p-4 rounded-xl shadow-sm border border-orange-100/50">
              <p className="text-sm text-gray-500 font-medium mb-1">Avg Order Value</p>
              <p className="text-2xl font-black text-gray-800">
                ₹{Number(revenueStats.avgOrderValue).toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        )}

        {/* Chart */}
        <div className="h-[300px] w-full">
          {loading ? (
            <div className="w-full h-full animate-pulse bg-gray-100 rounded-xl" />
          ) : revenueError ? (
            <div className="w-full h-full flex items-center justify-center bg-gray-50 rounded-xl border border-gray-100">
              <p className="text-gray-400 font-medium text-sm">Failed to load chart data.</p>
            </div>
          ) : !revenueData || revenueStats.totalRevenue === 0 ? (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gray-50 rounded-xl border border-gray-100">
              <p className="text-2xl mb-2">📊</p>
              <p className="text-gray-400 font-medium text-sm">No revenue data available for the last 7 days.</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fill: '#64748b' }} 
                  tickFormatter={(val) => val.slice(5)} 
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  tickFormatter={(val) => `₹${val}`}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)' }}
                  formatter={(value) => [`₹${value.toLocaleString('en-IN')}`, 'Revenue']}
                  labelFormatter={(label) => `Date: ${label}`}
                />
                <Area 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#f97316" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorRevenue)" 
                  animationDuration={1500}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
