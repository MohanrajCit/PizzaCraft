import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { updateCartItem, removeFromCart, clearCart } from '../../redux/slices/cartSlice';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { cart, loading } = useSelector((state) => state.cart);
  const [address, setAddress] = useState({ street: '', city: '', state: '', zipCode: '' });
  const [isProcessing, setIsProcessing] = useState(false);

  // Initialize Razorpay
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
    return () => document.body.removeChild(script);
  }, []);

  const handleUpdateQuantity = (itemId, currentQty, change) => {
    const newQty = currentQty + change;
    if (newQty < 1) return;
    dispatch(updateCartItem({ itemId, quantity: newQty }));
  };

  const handleCheckout = async () => {
    if (!address.street || !address.city || !address.state || !address.zipCode) {
      toast.error('Please enter delivery address details');
      return;
    }

    setIsProcessing(true);
    try {
      // 1. Create order on backend to get Razorpay Order ID
      const { data } = await api.post('/payment/create-order');
      
      const options = {
        key: data.key,
        amount: data.order.amount,
        currency: 'INR',
        name: 'PizzaCraft',
        description: 'Payment for your pizza order',
        order_id: data.order.id,
        handler: async function (response) {
          try {
            // 2. Verify payment on backend
            await api.post('/payment/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              deliveryAddress: address
            });
            
            toast.success('Payment successful! Order placed.');
            dispatch(clearCart());
            navigate('/orders');
          } catch (err) {
            toast.error('Payment verification failed');
          }
        },
        theme: { color: '#f97316' }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      toast.error('Failed to initialize payment');
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading) return <div className="text-center py-20 text-2xl">Loading Cart...</div>;

  if (!cart || cart.items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="text-8xl mb-6">🛒</div>
        <h2 className="text-3xl font-bold text-gray-800 mb-4">Your cart is empty</h2>
        <p className="text-gray-500 mb-8">Looks like you haven't added any pizzas yet.</p>
        <Link to="/build-pizza" className="px-8 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold rounded-full shadow hover:shadow-lg transition-all">
          Start Building Pizza
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-8 pb-10">
      {/* Cart Items Section */}
      <div className="lg:w-2/3 space-y-4">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Your Cart ({cart.items.length})</h1>
          <button onClick={() => dispatch(clearCart())} className="text-red-500 hover:text-red-600 font-medium text-sm border border-red-200 px-3 py-1 rounded-md hover:bg-red-50">
            Clear Cart
          </button>
        </div>

        {cart.items.map((item) => (
          <div key={item._id} className="glass-panel p-6 rounded-2xl flex flex-col md:flex-row gap-6 relative">
            <button 
              onClick={() => dispatch(removeFromCart(item._id))}
              className="absolute top-4 right-4 text-gray-400 hover:text-red-500"
            >
              ✕
            </button>
            
            <div className="w-24 h-24 bg-orange-100 rounded-xl flex items-center justify-center text-4xl shadow-inner shrink-0">
              🍕
            </div>
            
            <div className="flex-1">
              <h3 className="text-xl font-bold text-gray-800">{item.pizza.name}</h3>
              <p className="text-sm text-gray-500 mt-1 capitalize text-orange-600 font-medium">{item.pizza.size} Size</p>
              
              <div className="mt-3 text-sm text-gray-600 space-y-1">
                <p><span className="font-semibold">Base:</span> {item.pizza.base?.name}</p>
                <p><span className="font-semibold">Sauce:</span> {item.pizza.sauce?.name}</p>
                <p><span className="font-semibold">Cheese:</span> {item.pizza.cheese?.name}</p>
                {item.pizza.veggies?.length > 0 && (
                  <p><span className="font-semibold">Veggies:</span> {item.pizza.veggies.map(v => v.name).join(', ')}</p>
                )}
                {item.pizza.meats?.length > 0 && (
                  <p><span className="font-semibold">Meats:</span> {item.pizza.meats.map(m => m.name).join(', ')}</p>
                )}
              </div>
            </div>

            <div className="flex md:flex-col justify-between items-end gap-4 shrink-0">
              <p className="text-2xl font-bold text-gray-800">₹{item.price}</p>
              
              <div className="flex items-center bg-gray-100 rounded-lg p-1 border border-gray-200">
                <button onClick={() => handleUpdateQuantity(item._id, item.quantity, -1)} className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-white rounded shadow-sm transition-all">-</button>
                <span className="w-10 text-center font-bold text-gray-800">{item.quantity}</span>
                <button onClick={() => handleUpdateQuantity(item._id, item.quantity, 1)} className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-white rounded shadow-sm transition-all">+</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Checkout Section */}
      <div className="lg:w-1/3">
        <div className="glass-panel p-6 rounded-3xl sticky top-24 shadow-xl border-t-4 border-t-orange-500">
          <h3 className="text-xl font-bold text-gray-800 mb-6">Order Summary</h3>
          
          <div className="space-y-3 mb-6 pb-6 border-b border-gray-200">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>₹{cart.totalAmount}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Delivery Fee</span>
              <span className="text-green-600 font-medium">Free</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Taxes</span>
              <span>Included</span>
            </div>
          </div>
          
          <div className="flex justify-between items-center mb-8">
            <span className="text-lg font-bold text-gray-800">Total</span>
            <span className="text-3xl font-extrabold text-orange-600">₹{cart.totalAmount}</span>
          </div>

          <h4 className="font-bold text-gray-800 mb-4">Delivery Details</h4>
          <div className="space-y-3 mb-6">
            <input 
              type="text" placeholder="Street Address" required
              className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-orange-500 outline-none"
              value={address.street} onChange={e => setAddress({...address, street: e.target.value})}
            />
            <div className="flex gap-3">
              <input 
                type="text" placeholder="City" required
                className="w-1/2 px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-orange-500 outline-none"
                value={address.city} onChange={e => setAddress({...address, city: e.target.value})}
              />
              <input 
                type="text" placeholder="State" required
                className="w-1/2 px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-orange-500 outline-none"
                value={address.state} onChange={e => setAddress({...address, state: e.target.value})}
              />
            </div>
            <input 
              type="text" placeholder="Zip Code" required
              className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-orange-500 outline-none"
              value={address.zipCode} onChange={e => setAddress({...address, zipCode: e.target.value})}
            />
          </div>

          <button 
            onClick={handleCheckout}
            disabled={isProcessing}
            className="w-full py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isProcessing ? 'Processing...' : 'Pay with Razorpay 🔒'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;
