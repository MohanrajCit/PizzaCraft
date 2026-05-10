import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllOrdersAdmin, updateOrderStatus } from '../../redux/slices/orderSlice';

const AdminOrders = () => {
  const dispatch = useDispatch();
  const { adminOrders, totalPages, currentPage, loading } = useSelector((state) => state.order);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    dispatch(fetchAllOrdersAdmin({ page: 1, status: filter }));
  }, [dispatch, filter]);

  const handlePageChange = (page) => {
    dispatch(fetchAllOrdersAdmin({ page, status: filter }));
  };

  const handleStatusChange = (orderId, status) => {
    dispatch(updateOrderStatus({ orderId, status }));
  };

  const statuses = ['Order Received', 'In Kitchen', 'Sent To Delivery', 'Delivered'];

  const getStatusColor = (status) => {
    switch (status) {
      case 'Order Received': return 'bg-orange-100 text-orange-700';
      case 'In Kitchen': return 'bg-yellow-100 text-yellow-700';
      case 'Sent To Delivery': return 'bg-blue-100 text-blue-700';
      case 'Delivered': return 'bg-green-100 text-green-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  if (loading && adminOrders.length === 0) return <div className="text-center py-20 text-2xl">Loading Orders...</div>;

  return (
    <div className="max-w-7xl mx-auto pb-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
          <span>📋</span> All Orders
        </h1>
        
        <select 
          value={filter} 
          onChange={(e) => setFilter(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none bg-white font-medium"
        >
          <option value="">All Statuses</option>
          {statuses.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-gray-600 text-sm uppercase tracking-wider">
                <th className="p-4 font-semibold">Order ID / Date</th>
                <th className="p-4 font-semibold">Customer Details</th>
                <th className="p-4 font-semibold">Items</th>
                <th className="p-4 font-semibold">Amount</th>
                <th className="p-4 font-semibold">Status / Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {adminOrders.map(order => (
                <tr key={order._id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-4 align-top">
                    <p className="font-bold text-gray-800">#{order._id.toString().slice(-6).toUpperCase()}</p>
                    <p className="text-gray-500 mt-1">{new Date(order.createdAt).toLocaleString()}</p>
                  </td>
                  <td className="p-4 align-top">
                    <p className="font-bold text-gray-800">{order.user?.name}</p>
                    <p className="text-gray-600 mt-1">{order.user?.email}</p>
                    {order.deliveryAddress?.street && (
                      <p className="text-gray-500 text-xs mt-2 bg-gray-100 p-2 rounded">
                        {order.deliveryAddress.street}, {order.deliveryAddress.city}
                      </p>
                    )}
                  </td>
                  <td className="p-4 align-top max-w-xs">
                    <ul className="space-y-1">
                      {order.items.map((item, idx) => (
                        <li key={idx} className="text-gray-700 flex justify-between border-b border-gray-100 last:border-0 pb-1 last:pb-0">
                          <span className="truncate pr-2">{item.pizzaName}</span>
                          <span className="font-semibold text-gray-500">x{item.quantity}</span>
                        </li>
                      ))}
                    </ul>
                  </td>
                  <td className="p-4 align-top">
                    <p className="text-lg font-extrabold text-gray-800">₹{order.totalAmount}</p>
                    <p className="text-xs text-green-600 font-bold mt-1 bg-green-50 inline-block px-2 py-0.5 rounded">Paid via Razorpay</p>
                  </td>
                  <td className="p-4 align-top">
                    <div className="flex flex-col gap-2">
                      <span className={`px-3 py-1.5 rounded font-bold text-center ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                      <select 
                        value={order.status}
                        onChange={(e) => handleStatusChange(order._id, e.target.value)}
                        className="mt-2 text-xs border border-gray-300 rounded p-1.5 focus:ring-1 focus:ring-orange-500 outline-none"
                      >
                        {statuses.map(s => (
                          <option key={s} value={s} disabled={s === order.status}>{s}</option>
                        ))}
                      </select>
                    </div>
                  </td>
                </tr>
              ))}
              {adminOrders.length === 0 && (
                <tr>
                  <td colSpan="5" className="p-10 text-center text-gray-500 font-medium">No orders found matching criteria.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-gray-200 flex justify-center gap-2 bg-gray-50">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                onClick={() => handlePageChange(page)}
                className={`w-10 h-10 rounded-lg font-bold flex items-center justify-center transition-colors ${
                  currentPage === page 
                    ? 'bg-orange-500 text-white shadow-md' 
                    : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                {page}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminOrders;
