import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';
import toast from 'react-hot-toast';

export const fetchInventory = createAsyncThunk('inventory/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const response = await api.get('/inventory');
    return response.data.items;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch inventory');
  }
});

export const updateInventoryItem = createAsyncThunk('inventory/update', async ({ id, data }, { rejectWithValue }) => {
  try {
    const response = await api.put(`/inventory/${id}`, data);
    toast.success('Inventory updated');
    return response.data.item;
  } catch (error) {
    toast.error(error.response?.data?.message || 'Failed to update inventory');
    return rejectWithValue(error.response?.data?.message || 'Failed to update inventory');
  }
});

const initialState = {
  items: [],
  loading: false,
  error: null,
};

const inventorySlice = createSlice({
  name: 'inventory',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchInventory.pending, (state) => { state.loading = true; })
      .addCase(fetchInventory.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchInventory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateInventoryItem.fulfilled, (state, action) => {
        const index = state.items.findIndex(i => i._id === action.payload._id);
        if (index !== -1) state.items[index] = action.payload;
      });
  },
});

export default inventorySlice.reducer;
