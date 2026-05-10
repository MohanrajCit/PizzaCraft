import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getMe } from './redux/slices/authSlice';
import { connectSocket, disconnectSocket, socket } from './socket';
import { fetchCart } from './redux/slices/cartSlice';
import { addSocketOrder, updateSocketOrder } from './redux/slices/orderSlice';

// Components
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import VerifyEmail from './pages/VerifyEmail';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/user/Dashboard';
import PizzaBuilder from './pages/user/PizzaBuilder';
import Cart from './pages/user/Cart';
import Orders from './pages/user/Orders';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminPopularPizzas from './pages/admin/AdminPopularPizzas';
import Inventory from './pages/admin/Inventory';
import AdminOrders from './pages/admin/AdminOrders';

function App() {
  const dispatch = useDispatch();
  const { user, isAuthenticated, loading } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(getMe());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated && user) {
      dispatch(fetchCart());
      connectSocket();
      
      socket.emit('joinRoom', user.id);
      if (user.role === 'admin') {
        socket.emit('joinAdmin');
      }

      const handleOrderUpdate = (data) => {
        dispatch(updateSocketOrder({ orderId: data.order._id, order: data.order }));
      };

      const handleAdminOrderUpdate = (data) => {
         dispatch(updateSocketOrder({ orderId: data.order._id, order: data.order }));
      };
      
      const handleNewOrder = (data) => {
         dispatch(addSocketOrder(data.order));
      };

      socket.on('orderUpdate', handleOrderUpdate);
      socket.on('orderStatusUpdate', handleOrderUpdate);
      if(user.role === 'admin') {
         socket.on('adminOrderUpdate', handleAdminOrderUpdate);
         socket.on('newOrder', handleNewOrder);
      }

      return () => {
        socket.off('orderUpdate', handleOrderUpdate);
        socket.off('orderStatusUpdate', handleOrderUpdate);
        socket.off('adminOrderUpdate', handleAdminOrderUpdate);
        socket.off('newOrder', handleNewOrder);
        disconnectSocket();
      };
    }
  }, [isAuthenticated, user, dispatch]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-300">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to={user?.role === 'admin' ? '/admin/dashboard' : '/dashboard'} replace />} />
          <Route path="/register" element={!isAuthenticated ? <Register /> : <Navigate to={user?.role === 'admin' ? '/admin/dashboard' : '/dashboard'} replace />} />
          <Route path="/verify-email/:token" element={<VerifyEmail />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />

          {/* User Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/build-pizza" element={<PizzaBuilder />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/orders" element={<Orders />} />
          </Route>

          {/* Admin Protected Routes */}
          <Route element={<ProtectedRoute adminOnly={true} />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/popular-pizzas" element={<AdminPopularPizzas />} />
            <Route path="/admin/inventory" element={<Inventory />} />
            <Route path="/admin/orders" element={<AdminOrders />} />
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          </Route>
        </Routes>
      </main>
    </div>
  );
}

export default App;
