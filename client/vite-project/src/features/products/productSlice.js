
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import {
  getProducts,
  getProductById,
  getFeaturedProducts,
  getProductsByCategory,
  getRelatedProducts,
} from "./productApi";

const getError = (error, fallback) =>
  error.response?.data?.message || fallback;

export const fetchProducts = createAsyncThunk(
  "products/fetchProducts",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await getProducts(params);
    } catch (error) {
      return rejectWithValue(getError(error, "Failed to fetch products"));
    }
  }
);

export const fetchProductById = createAsyncThunk(
  "products/fetchProductById",
  async (productId, { rejectWithValue }) => {
    try {
      return await getProductById(productId);
    } catch (error) {
      return rejectWithValue(getError(error, "Failed to fetch product"));
    }
  }
);

export const fetchFeaturedProducts = createAsyncThunk(
  "products/fetchFeaturedProducts",
  async (_, { rejectWithValue }) => {
    try {
      return await getFeaturedProducts();
    } catch (error) {
      return rejectWithValue(
        getError(error, "Failed to fetch featured products")
      );
    }
  }
);

export const fetchProductsByCategory = createAsyncThunk(
  "products/fetchProductsByCategory",
  async (categoryId, { rejectWithValue }) => {
    try {
      return await getProductsByCategory(categoryId);
    } catch (error) {
      return rejectWithValue(
        getError(error, "Failed to fetch category products")
      );
    }
  }
);

export const fetchRelatedProducts = createAsyncThunk(
  "products/fetchRelatedProducts",
  async (productId, { rejectWithValue }) => {
    try {
      return await getRelatedProducts(productId);
    } catch (error) {
      return rejectWithValue(
        getError(error, "Failed to fetch related products")
      );
    }
  }
);

const initialState = {
  products: [],
  featuredProducts: [],
  relatedProducts: [],
  selectedProduct: null,

  total: 0,
  page: 1,
  pages: 1,

  isLoading: false,
  isDetailsLoading: false,
  isFeaturedLoading: false,
  isRelatedLoading: false,

  error: null,
  detailsError: null,
};

const productSlice = createSlice({
  name: "products",
  initialState,

  reducers: {
    clearProductError: (state) => {
      state.error = null;
      state.detailsError = null;
    },

    clearSelectedProduct: (state) => {
      state.selectedProduct = null;
      state.detailsError = null;
      state.relatedProducts = [];
    },
  },

  extraReducers: (builder) => {
    builder
      // All products
      .addCase(fetchProducts.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.isLoading = false;
        state.products = action.payload.products || [];
        state.total = action.payload.total || 0;
        state.page = action.payload.page || 1;
        state.pages = action.payload.pages || 1;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Single product
      .addCase(fetchProductById.pending, (state) => {
        state.isDetailsLoading = true;
        state.selectedProduct = null;
        state.detailsError = null;
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.isDetailsLoading = false;
        state.selectedProduct = action.payload.product;
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.isDetailsLoading = false;
        state.detailsError = action.payload;
      })

      // Featured products
      .addCase(fetchFeaturedProducts.pending, (state) => {
        state.isFeaturedLoading = true;
      })
      .addCase(fetchFeaturedProducts.fulfilled, (state, action) => {
        state.isFeaturedLoading = false;
        state.featuredProducts = action.payload.products || [];
      })
      .addCase(fetchFeaturedProducts.rejected, (state) => {
        state.isFeaturedLoading = false;
      })

      // Category products
      .addCase(fetchProductsByCategory.fulfilled, (state, action) => {
        state.products = action.payload.products || [];
        state.total = action.payload.total || 0;
      })

      // Related products
      .addCase(fetchRelatedProducts.pending, (state) => {
        state.isRelatedLoading = true;
      })
      .addCase(fetchRelatedProducts.fulfilled, (state, action) => {
        state.isRelatedLoading = false;
        state.relatedProducts = action.payload.products || [];
      })
      .addCase(fetchRelatedProducts.rejected, (state) => {
        state.isRelatedLoading = false;
      });
  },
});

export const {
  clearProductError,
  clearSelectedProduct,
} = productSlice.actions;

export default productSlice.reducer;
