import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center px-4">
      <h1 className="text-5xl md:text-7xl font-extrabold mb-6 bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 bg-clip-text text-transparent drop-shadow-sm">
        Welcome to PizzaCraft
      </h1>
      <p className="text-xl md:text-2xl text-gray-600 mb-10 max-w-2xl leading-relaxed">
        Build your dream pizza with our custom pizza builder. Fresh ingredients, unlimited possibilities, delivered hot.
      </p>
      <div className="flex gap-4">
        <Link
          to="/register"
          className="px-8 py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
        >
          Start Building
        </Link>
        <Link
          to="/login"
          className="px-8 py-4 bg-white text-orange-600 font-bold rounded-full shadow-md border border-orange-100 hover:shadow-lg hover:bg-orange-50 transition-all duration-300"
        >
          Login
        </Link>
      </div>
      
      <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl">
        <div className="glass-panel p-8 rounded-2xl flex flex-col items-center">
          <div className="text-4xl mb-4">🎨</div>
          <h3 className="text-xl font-bold mb-2">Custom Built</h3>
          <p className="text-gray-600 text-sm">Choose from dozens of fresh bases, sauces, cheeses, and toppings to create your masterpiece.</p>
        </div>
        <div className="glass-panel p-8 rounded-2xl flex flex-col items-center">
          <div className="text-4xl mb-4">🚀</div>
          <h3 className="text-xl font-bold mb-2">Live Tracking</h3>
          <p className="text-gray-600 text-sm">Watch your order progress in real-time from our kitchen straight to your door.</p>
        </div>
        <div className="glass-panel p-8 rounded-2xl flex flex-col items-center">
          <div className="text-4xl mb-4">🔥</div>
          <h3 className="text-xl font-bold mb-2">Wood Fired</h3>
          <p className="text-gray-600 text-sm">Authentic preparation ensuring the perfect crust and melted cheese every time.</p>
        </div>
      </div>
    </div>
  );
};

export default Home;
