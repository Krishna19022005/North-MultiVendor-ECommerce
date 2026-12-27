
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import {
  getMyNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  clearAllNotifications,
} from "./notificationApi";

const getError = (error, fallback) =>
  error.response?.data?.message || fallback;

export const fetchNotifications = createAsyncThunk(
  "notifications/fetchNotifications",
  async (_, { rejectWithValue }) => {
    try {
      return await getMyNotifications();
    } catch (error) {
      return rejectWithValue(
        getError(error, "Failed to fetch notifications")
      );
    }
  }
);

export const fetchUnreadCount = createAsyncThunk(
  "notifications/fetchUnreadCount",
  async (_, { rejectWithValue }) => {
    try {
      return await getUnreadNotificationCount();
    } catch (error) {
      return rejectWithValue(
        getError(error, "Failed to fetch unread count")
      );
    }
  }
);

export const markNotificationRead = createAsyncThunk(
  "notifications/markNotificationRead",
  async (notificationId, { rejectWithValue }) => {
    try {
      const response = await markNotificationAsRead(notificationId);
      return response.notification;
    } catch (error) {
      return rejectWithValue(
        getError(error, "Failed to mark notification as read")
      );
    }
  }
);

export const markAllRead = createAsyncThunk(
  "notifications/markAllRead",
  async (_, { rejectWithValue }) => {
    try {
      return await markAllNotificationsAsRead();
    } catch (error) {
      return rejectWithValue(
        getError(error, "Failed to mark all notifications as read")
      );
    }
  }
);

export const removeNotification = createAsyncThunk(
  "notifications/removeNotification",
  async (notificationId, { rejectWithValue }) => {
    try {
      await deleteNotification(notificationId);
      return notificationId;
    } catch (error) {
      return rejectWithValue(
        getError(error, "Failed to delete notification")
      );
    }
  }
);

export const removeAllNotifications = createAsyncThunk(
  "notifications/removeAllNotifications",
  async (_, { rejectWithValue }) => {
    try {
      return await clearAllNotifications();
    } catch (error) {
      return rejectWithValue(
        getError(error, "Failed to clear notifications")
      );
    }
  }
);

const initialState = {
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  isUpdating: false,
  error: null,
};

const notificationSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    resetNotifications: () => initialState,
    clearNotificationError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch notifications
      .addCase(fetchNotifications.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.isLoading = false;
        state.notifications = action.payload.notifications || [];
        state.unreadCount = state.notifications.filter(
          (notification) => !notification.isRead
        ).length;
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Fetch unread count
      .addCase(fetchUnreadCount.fulfilled, (state, action) => {
        state.unreadCount = action.payload.unreadCount || 0;
      })

      // Mark one as read
      .addCase(markNotificationRead.pending, (state) => {
        state.isUpdating = true;
        state.error = null;
      })
      .addCase(markNotificationRead.fulfilled, (state, action) => {
        state.isUpdating = false;

        const index = state.notifications.findIndex(
          (notification) => notification._id === action.payload?._id
        );

        if (index !== -1) {
          state.notifications[index] = action.payload;
        }

        state.unreadCount = state.notifications.filter(
          (notification) => !notification.isRead
        ).length;
      })
      .addCase(markNotificationRead.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload;
      })

      // Mark all as read
      .addCase(markAllRead.pending, (state) => {
        state.isUpdating = true;
        state.error = null;
      })
      .addCase(markAllRead.fulfilled, (state) => {
        state.isUpdating = false;
        state.notifications = state.notifications.map((notification) => ({
          ...notification,
          isRead: true,
        }));
        state.unreadCount = 0;
      })
      .addCase(markAllRead.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload;
      })

      // Delete one
      .addCase(removeNotification.pending, (state) => {
        state.isUpdating = true;
        state.error = null;
      })
      .addCase(removeNotification.fulfilled, (state, action) => {
        state.isUpdating = false;

        state.notifications = state.notifications.filter(
          (notification) => notification._id !== action.payload
        );

        state.unreadCount = state.notifications.filter(
          (notification) => !notification.isRead
        ).length;
      })
      .addCase(removeNotification.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload;
      })

      // Delete all
      .addCase(removeAllNotifications.pending, (state) => {
        state.isUpdating = true;
        state.error = null;
      })
      .addCase(removeAllNotifications.fulfilled, (state) => {
        state.isUpdating = false;
        state.notifications = [];
        state.unreadCount = 0;
      })
      .addCase(removeAllNotifications.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload;
      });
  },
});

export const {
  resetNotifications,
  clearNotificationError,
} = notificationSlice.actions;

export default notificationSlice.reducer;
