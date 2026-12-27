
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as addressApi from "./addressApi";

// Fetch all addresses
export const fetchAddresses = createAsyncThunk(
  "addresses/fetchAddresses",
  async (_, { rejectWithValue }) => {
    try {
      return await addressApi.getAddresses();
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch addresses"
      );
    }
  }
);

// Add address
export const createAddress = createAsyncThunk(
  "addresses/createAddress",
  async (addressData, { rejectWithValue }) => {
    try {
      return await addressApi.addAddress(addressData);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to add address"
      );
    }
  }
);

// Update address
export const editAddress = createAsyncThunk(
  "addresses/editAddress",
  async ({ addressId, addressData }, { rejectWithValue }) => {
    try {
      return await addressApi.updateAddress({ addressId, addressData });
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update address"
      );
    }
  }
);

// Delete address
export const removeAddress = createAsyncThunk(
  "addresses/removeAddress",
  async (addressId, { rejectWithValue }) => {
    try {
      return await addressApi.deleteAddress(addressId);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete address"
      );
    }
  }
);

// Set default address
export const makeDefaultAddress = createAsyncThunk(
  "addresses/makeDefaultAddress",
  async (addressId, { rejectWithValue }) => {
    try {
      return await addressApi.setDefaultAddress(addressId);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to set default address"
      );
    }
  }
);

// Fetch single address
export const fetchAddressById = createAsyncThunk(
  "addresses/fetchAddressById",
  async (addressId, { rejectWithValue }) => {
    try {
      return await addressApi.getAddressById(addressId);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch address"
      );
    }
  }
);

const initialState = {
  addresses: [],
  selectedAddress: null,
  isLoading: false,
  isSubmitting: false,
  isDeleting: false,
  error: null,
  successMessage: null,
};

const addressSlice = createSlice({
  name: "addresses",
  initialState,

  reducers: {
    clearAddressMessages: (state) => {
      state.error = null;
      state.successMessage = null;
    },
    clearSelectedAddress: (state) => {
      state.selectedAddress = null;
    },
  },

  extraReducers: (builder) => {
    builder
      // Fetch all addresses
      .addCase(fetchAddresses.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAddresses.fulfilled, (state, action) => {
        state.isLoading = false;
        state.addresses = action.payload.addresses;
      })
      .addCase(fetchAddresses.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Add address
      .addCase(createAddress.pending, (state) => {
        state.isSubmitting = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(createAddress.fulfilled, (state, action) => {
        state.isSubmitting = false;
        state.addresses.push(action.payload.address);

        state.addresses.sort(
          (a, b) => Number(b.isDefault) - Number(a.isDefault)
        );

        state.successMessage = action.payload.message;
      })
      .addCase(createAddress.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload;
      })

      // Update address
      .addCase(editAddress.pending, (state) => {
        state.isSubmitting = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(editAddress.fulfilled, (state, action) => {
        state.isSubmitting = false;

        state.addresses = state.addresses.map((address) =>
          address._id === action.payload.address._id
            ? action.payload.address
            : {
                ...address,
                isDefault: action.payload.address.isDefault
                  ? false
                  : address.isDefault,
              }
        );

        state.addresses.sort(
          (a, b) => Number(b.isDefault) - Number(a.isDefault)
        );

        state.successMessage = action.payload.message;
      })
      .addCase(editAddress.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload;
      })

      // Delete address
      .addCase(removeAddress.pending, (state) => {
        state.isDeleting = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(removeAddress.fulfilled, (state, action) => {
        state.isDeleting = false;

        // The server selects a replacement default when needed.
        // Refresh the list after deletion to get the authoritative state.
        state.successMessage = action.payload.message;
      })
      .addCase(removeAddress.rejected, (state, action) => {
        state.isDeleting = false;
        state.error = action.payload;
      })

      // Set default address
      .addCase(makeDefaultAddress.pending, (state) => {
        state.isSubmitting = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(makeDefaultAddress.fulfilled, (state, action) => {
        state.isSubmitting = false;

        state.addresses = state.addresses.map((address) => ({
          ...address,
          isDefault: address._id === action.payload.address._id,
        }));

        state.addresses.sort(
          (a, b) => Number(b.isDefault) - Number(a.isDefault)
        );

        state.successMessage = action.payload.message;
      })
      .addCase(makeDefaultAddress.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload;
      })

      // Fetch single address
      .addCase(fetchAddressById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAddressById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.selectedAddress = action.payload.address;
      })
      .addCase(fetchAddressById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const {
  clearAddressMessages,
  clearSelectedAddress,
} = addressSlice.actions;

export default addressSlice.reducer;
