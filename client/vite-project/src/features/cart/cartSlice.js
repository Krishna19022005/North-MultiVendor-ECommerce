
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import {
  getMyCart,
  addProductToCart,
  updateCartQuantity,
  removeProductFromCart,
  clearServerCart,
} from "./cartApi";

const getErrorMessage = (error, fallback) =>
  error.response?.data?.message || fallback;

// Fetch cart
export const fetchCart = createAsyncThunk(
  "cart/fetchCart",
  async (_, { rejectWithValue }) => {
    try {
      return await getMyCart();
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to fetch cart"));
    }
  }
);

// Add product and refresh cart
export const addToCart = createAsyncThunk(
  "cart/addToCart",
  async (productData, { rejectWithValue }) => {
    try {
      await addProductToCart(productData);
      return await getMyCart();
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to add product"));
    }
  }
);

// Update quantity and refresh cart
export const updateQuantity = createAsyncThunk(
  "cart/updateQuantity",
  async (data, { rejectWithValue }) => {
    try {
      await updateCartQuantity(data);
      return await getMyCart();
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to update quantity")
      );
    }
  }
);

// Remove product and refresh cart
export const removeFromCart = createAsyncThunk(
  "cart/removeFromCart",
  async (productId, { rejectWithValue }) => {
    try {
      await removeProductFromCart(productId);
      return await getMyCart();
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to remove product")
      );
    }
  }
);

// Clear cart
export const clearCart = createAsyncThunk(
  "cart/clearCart",
  async (_, { rejectWithValue }) => {
    try {
      await clearServerCart();
      return await getMyCart();
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to clear cart"));
    }
  }
);

const initialState = {
  items: [],
  totalItems: 0,
  subtotal: 0,
  isLoading: false,
  isUpdating: false,
  error: null,
};

const cartSlice = createSlice({
  name: "cart",
  initialState,

  reducers: {
    clearCartError: (state) => {
      state.error = null;
    },
    resetCart: () => initialState,
  },

  extraReducers: (builder) => {
    builder
      // Fetch cart
      .addCase(fetchCart.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload.cart.items;
        state.totalItems = action.payload.totalItems;
        state.subtotal = action.payload.subtotal;
      })
      .addCase(fetchCart.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Add product
      .addCase(addToCart.pending, (state) => {
        state.isUpdating = true;
        state.error = null;
      })
      .addCase(addToCart.fulfilled, (state, action) => {
        state.isUpdating = false;
        state.items = action.payload.cart.items;
        state.totalItems = action.payload.totalItems;
        state.subtotal = action.payload.subtotal;
      })
      .addCase(addToCart.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload;
      })

      // Update quantity
      .addCase(updateQuantity.pending, (state) => {
        state.isUpdating = true;
        state.error = null;
      })
      .addCase(updateQuantity.fulfilled, (state, action) => {
        state.isUpdating = false;
        state.items = action.payload.cart.items;
        state.totalItems = action.payload.totalItems;
        state.subtotal = action.payload.subtotal;
      })
      .addCase(updateQuantity.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload;
      })

      // Remove product
      .addCase(removeFromCart.pending, (state) => {
        state.isUpdating = true;
        state.error = null;
      })
      .addCase(removeFromCart.fulfilled, (state, action) => {
        state.isUpdating = false;
        state.items = action.payload.cart.items;
        state.totalItems = action.payload.totalItems;
        state.subtotal = action.payload.subtotal;
      })
      .addCase(removeFromCart.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload;
      })

      // Clear cart
      .addCase(clearCart.pending, (state) => {
        state.isUpdating = true;
        state.error = null;
      })
      .addCase(clearCart.fulfilled, (state, action) => {
        state.isUpdating = false;
        state.items = action.payload.cart.items;
        state.totalItems = action.payload.totalItems;
        state.subtotal = action.payload.subtotal;
      })
      .addCase(clearCart.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload;
      });
  },
});

export const { clearCartError, resetCart } = cartSlice.actions;

export default cartSlice.reducer;
