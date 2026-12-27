
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as orderApi from "./orderApi";

// Fetch customer orders
export const fetchMyOrders = createAsyncThunk(
  "orders/fetchMyOrders",
  async (_, { rejectWithValue }) => {
    try {
      return await orderApi.getMyOrders();
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch orders"
      );
    }
  }
);

// Fetch single order
export const fetchOrderById = createAsyncThunk(
  "orders/fetchOrderById",
  async (orderId, { rejectWithValue }) => {
    try {
      return await orderApi.getOrderById(orderId);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch order details"
      );
    }
  }
);

// Place order
export const placeOrder = createAsyncThunk(
  "orders/placeOrder",
  async (checkoutData, { rejectWithValue }) => {
    try {
      return await orderApi.checkout(checkoutData);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to place order"
      );
    }
  }
);

// Cancel order
export const cancelCustomerOrder = createAsyncThunk(
  "orders/cancelOrder",
  async (orderId, { rejectWithValue }) => {
    try {
      return await orderApi.cancelOrder(orderId);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to cancel order"
      );
    }
  }
);

const initialState = {
  orders: [],
  selectedOrder: null,
  isLoading: false,
  isDetailsLoading: false,
  isSubmitting: false,
  isCancelling: false,
  error: null,
  successMessage: null,
};

const orderSlice = createSlice({
  name: "orders",
  initialState,

  reducers: {
    clearOrderMessages: (state) => {
      state.error = null;
      state.successMessage = null;
    },

    clearSelectedOrder: (state) => {
      state.selectedOrder = null;
    },
  },

  extraReducers: (builder) => {
    builder

      // Fetch all orders
      .addCase(fetchMyOrders.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchMyOrders.fulfilled, (state, action) => {
        state.isLoading = false;
        state.orders = action.payload.orders || [];
      })
      .addCase(fetchMyOrders.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Fetch single order
      .addCase(fetchOrderById.pending, (state) => {
        state.isDetailsLoading = true;
        state.error = null;
        state.selectedOrder = null;
      })
      .addCase(fetchOrderById.fulfilled, (state, action) => {
        state.isDetailsLoading = false;
        state.selectedOrder = action.payload.order;
      })
      .addCase(fetchOrderById.rejected, (state, action) => {
        state.isDetailsLoading = false;
        state.error = action.payload;
      })

      // Place order
      .addCase(placeOrder.pending, (state) => {
        state.isSubmitting = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.isSubmitting = false;
        state.successMessage = action.payload.message;

        if (action.payload.order) {
          state.orders.unshift(action.payload.order);
        }
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload;
      })

      // Cancel order
      .addCase(cancelCustomerOrder.pending, (state) => {
        state.isCancelling = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(cancelCustomerOrder.fulfilled, (state, action) => {
        state.isCancelling = false;
        state.successMessage = action.payload.message;

        const updatedOrder = action.payload.order;

        if (updatedOrder) {
          state.orders = state.orders.map((order) =>
            order._id === updatedOrder._id ? updatedOrder : order
          );

          if (state.selectedOrder?._id === updatedOrder._id) {
            state.selectedOrder = updatedOrder;
          }
        }
      })
      .addCase(cancelCustomerOrder.rejected, (state, action) => {
        state.isCancelling = false;
        state.error = action.payload;
      });
  },
});

export const {
  clearOrderMessages,
  clearSelectedOrder,
} = orderSlice.actions;

export default orderSlice.reducer;
