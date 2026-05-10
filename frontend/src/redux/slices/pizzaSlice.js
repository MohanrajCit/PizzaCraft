import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';
import toast from 'react-hot-toast';

export const fetchIngredients = createAsyncThunk('pizza/fetchIngredients', async (_, { rejectWithValue }) => {
  try {
    const response = await api.get('/pizzas/ingredients');
    console.log('🍕 fetchIngredients API Response:', response.data);
    return response.data.ingredients;
  } catch (error) {
    console.error('🍕 fetchIngredients API Error:', error);
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch ingredients');
  }
});

export const createCustomPizza = createAsyncThunk('pizza/createCustom', async (pizzaData, { rejectWithValue }) => {
  try {
    const response = await api.post('/pizzas/custom', pizzaData);
    return response.data.pizza;
  } catch (error) {
    toast.error(error.response?.data?.message || 'Failed to create pizza');
    return rejectWithValue(error.response?.data?.message || 'Failed to create pizza');
  }
});

const initialState = {
  ingredients: {
    bases: [],
    sauces: [],
    cheeses: [],
    veggies: [],
    meats: [],
  },
  loading: false,
  error: null,
};

const pizzaSlice = createSlice({
  name: 'pizza',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchIngredients.pending, (state) => { state.loading = true; })
      .addCase(fetchIngredients.fulfilled, (state, action) => {
        state.loading = false;
        state.ingredients = action.payload;
      })
      .addCase(fetchIngredients.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default pizzaSlice.reducer;
