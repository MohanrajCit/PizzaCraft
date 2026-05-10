import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import cartReducer from './slices/cartSlice';
import pizzaReducer from './slices/pizzaSlice';
import inventoryReducer from './slices/inventorySlice';
import orderReducer from './slices/orderSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    cart: cartReducer,
    pizza: pizzaReducer,
    inventory: inventoryReducer,
    order: orderReducer,
  },
});

export default store;
