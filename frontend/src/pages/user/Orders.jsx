import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOrders } from '../../redux/slices/orderSlice';

const Orders = () => {
  const dispatch = useDispatch();
  const { orders, loading } = useSelector((state) => state.order);

  useEffect(() => {
    dispatch(fetchOrders());
  }, [dispatch]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Order Received': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'In Kitchen': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'Sent To Delivery': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'Delivered': return 'bg-green-100 text-green-700 border-green-200';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusStep = (status) => {
    const statuses = ['Order Received', 'In Kitchen', 'Sent To Delivery', 'Delivered'];
    return statuses.indexOf(status);
  };

  if (loading && orders.length === 0) return <div className="text-center py-20 text-2xl">Loading Orders...</div>;

  return (
    <div className="max-w-4xl mx-auto pb-10">
      <h1 className="text-3xl font-bold text-gray-800 mb-8 flex items-center gap-3">
        <span>📦</span> My Orders
      </h1>

      {orders.length === 0 ? (
        <div className="glass-panel p-10 rounded-2xl text-center">
          <p className="text-gray-500 mb-4">You have no order history.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => {
            const currentStep = getStatusStep(order.status);
            
            return (
              <div key={order._id} className="glass-panel p-6 rounded-3xl shadow-sm border border-gray-100">
                <div className="flex flex-col md:flex-row justify-between md:items-center border-b border-gray-100 pb-4 mb-6">
                  <div>
                    <h3 className="text-lg font-bold text-gray-800">Order #{order._id.toString().slice(-8).toUpperCase()}</h3>
                    <p className="text-sm text-gray-500 mt-1">{new Date(order.createdAt).toLocaleString()}</p>
                  </div>
                  <div className="mt-3 md:mt-0 text-right">
                    <span className={`px-4 py-2 rounded-full text-sm font-bold border ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                    <p className="text-xl font-extrabold text-gray-800 mt-2">₹{order.totalAmount}</p>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mb-8 px-2">
                  <div className="relative">
                    <div className="overflow-hidden h-2 mb-4 text-xs flex rounded-full bg-gray-200">
                      <div style={{ width: `${(currentStep / 3) * 100}%` }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-green-500 transition-all duration-500"></div>
                    </div>
                    <div className="flex justify-between text-xs font-medium text-gray-500 px-1">
                      <span className={currentStep >= 0 ? 'text-green-600 font-bold' : ''}>Received</span>
                      <span className={currentStep >= 1 ? 'text-green-600 font-bold' : ''}>Kitchen</span>
                      <span className={currentStep >= 2 ? 'text-green-600 font-bold' : ''}>Delivery</span>
                      <span className={currentStep >= 3 ? 'text-green-600 font-bold' : ''}>Delivered</span>
                    </div>
                  </div>
                </div>

                {/* Items list */}
                <div className="space-y-3">
                  <h4 className="font-semibold text-gray-700 text-sm uppercase tracking-wider mb-3">Items Ordered</h4>
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center bg-gray-50 p-3 rounded-xl border border-gray-100">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center text-lg">🍕</div>
                        <div>
                          <p className="font-bold text-gray-800">{item.pizzaName}</p>
                          <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                        </div>
                      </div>
                      <p className="font-bold text-gray-700">₹{item.price * item.quantity}</p>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  );
};

export default Orders;
