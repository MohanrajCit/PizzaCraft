import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';
import toast from 'react-hot-toast';

export const fetchOrders = createAsyncThunk('order/fetchOrders', async (_, { rejectWithValue }) => {
  try {
    const response = await api.get('/orders');
    return response.data.orders;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch orders');
  }
});

export const fetchAllOrdersAdmin = createAsyncThunk('order/fetchAll', async (params, { rejectWithValue }) => {
  try {
    const { page = 1, status } = params || {};
    const query = new URLSearchParams({ page });
    if (status) query.append('status', status);
    
    const response = await api.get(`/orders/admin/all?${query.toString()}`);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch all orders');
  }
});

export const updateOrderStatus = createAsyncThunk('order/updateStatus', async ({ orderId, status }, { rejectWithValue }) => {
  try {
    const response = await api.put(`/orders/admin/${orderId}/status`, { status });
    toast.success('Order status updated');
    return response.data.order;
  } catch (error) {
    toast.error(error.response?.data?.message || 'Failed to update status');
    return rejectWithValue(error.response?.data?.message || 'Failed to update status');
  }
});

const initialState = {
  orders: [],
  adminOrders: [],
  totalAdminOrders: 0,
  totalPages: 1,
  currentPage: 1,
  loading: false,
  error: null,
};

const orderSlice = createSlice({
  name: 'order',
  initialState,
  reducers: {
    addSocketOrder: (state, action) => {
      // Add new order to top of list
      state.orders.unshift(action.payload);
      state.adminOrders.unshift(action.payload);
    },
    updateSocketOrder: (state, action) => {
      const { orderId, status, order } = action.payload;
      const index = state.orders.findIndex(o => o._id === orderId);
      if (index !== -1) {
        if (order) state.orders[index] = order;
        else state.orders[index].status = status;
      }
      
      const adminIndex = state.adminOrders.findIndex(o => o._id === orderId);
      if (adminIndex !== -1) {
        if (order) state.adminOrders[adminIndex] = order;
        else state.adminOrders[adminIndex].status = status;
      }
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrders.pending, (state) => { state.loading = true; })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload;
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchAllOrdersAdmin.pending, (state) => { state.loading = true; })
      .addCase(fetchAllOrdersAdmin.fulfilled, (state, action) => {
        state.loading = false;
        state.adminOrders = action.payload.orders;
        state.totalAdminOrders = action.payload.total;
        state.totalPages = action.payload.pages;
        state.currentPage = action.payload.page;
      })
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        const order = action.payload;
        const adminIndex = state.adminOrders.findIndex(o => o._id === order._id);
        if (adminIndex !== -1) state.adminOrders[adminIndex] = order;
        
        const index = state.orders.findIndex(o => o._id === order._id);
        if (index !== -1) state.orders[index] = order;
      });
  },
});

export const { addSocketOrder, updateSocketOrder } = orderSlice.actions;
export default orderSlice.reducer;
