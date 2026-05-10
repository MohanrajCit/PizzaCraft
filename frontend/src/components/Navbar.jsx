import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logoutUser } from '../redux/slices/authSlice';
import { resetCart } from '../redux/slices/cartSlice';

const Navbar = () => {
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const { cart } = useSelector((state) => state.cart);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logoutUser());
    dispatch(resetCart());
    navigate('/');
  };

  const cartItemCount = cart?.items?.reduce((acc, item) => acc + item.quantity, 0) || 0;

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center">
              <span className="text-2xl font-bold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
                🍕 PizzaCraft
              </span>
            </Link>
          </div>
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                {user?.role === 'admin' ? (
                  <>
                    <Link to="/admin/dashboard" className="text-gray-700 hover:text-orange-500 px-3 py-2 rounded-md font-medium">Dashboard</Link>
                    <Link to="/admin/popular-pizzas" className="text-gray-700 hover:text-orange-500 px-3 py-2 rounded-md font-medium">Popular Picks</Link>
                    <Link to="/admin/inventory" className="text-gray-700 hover:text-orange-500 px-3 py-2 rounded-md font-medium">Inventory</Link>
                    <Link to="/admin/orders" className="text-gray-700 hover:text-orange-500 px-3 py-2 rounded-md font-medium">Orders</Link>
                  </>
                ) : (
                  <>
                    <Link to="/dashboard" className="text-gray-700 hover:text-orange-500 px-3 py-2 rounded-md font-medium">Dashboard</Link>
                    <Link to="/build-pizza" className="text-gray-700 hover:text-orange-500 px-3 py-2 rounded-md font-medium">Build Pizza</Link>
                    <Link to="/orders" className="text-gray-700 hover:text-orange-500 px-3 py-2 rounded-md font-medium">My Orders</Link>
                    <Link to="/cart" className="relative text-gray-700 hover:text-orange-500 px-3 py-2 rounded-md font-medium flex items-center">
                      🛒 Cart
                      {cartItemCount > 0 && (
                        <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 bg-red-600 rounded-full">
                          {cartItemCount}
                        </span>
                      )}
                    </Link>
                  </>
                )}
                <button
                  onClick={handleLogout}
                  className="bg-red-50 hover:bg-red-100 text-red-600 px-4 py-2 rounded-md font-medium transition-colors"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-gray-700 hover:text-orange-500 px-3 py-2 rounded-md font-medium">Login</Link>
                <Link to="/register" className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-4 py-2 rounded-md font-medium hover:from-orange-600 hover:to-red-600 transition-all shadow-md">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
