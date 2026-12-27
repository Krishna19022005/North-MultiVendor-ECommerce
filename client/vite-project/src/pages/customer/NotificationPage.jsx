
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Bell,
  ShoppingBag,
  CreditCard,
  Store,
  Wallet,
  Megaphone,
  Info,
  CheckCheck,
  Trash2,
  LoaderCircle,
  Inbox,
} from "lucide-react";

import {
  fetchNotifications,
  markNotificationRead,
  markAllRead,
  removeNotification,
  removeAllNotifications,
  clearNotificationError,
} from "../../features/notifications/notificationSlice";

const notificationIcons = {
  order: ShoppingBag,
  payment: CreditCard,
  seller: Store,
  payout: Wallet,
  announcement: Megaphone,
  general: Info,
};

const formatDate = (date) => {
  if (!date) return "";

  const notificationDate = new Date(date);

  if (Number.isNaN(notificationDate.getTime())) return "";

  return notificationDate.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

function NotificationsPage() {
  const dispatch = useDispatch();

  const {
    notifications,
    unreadCount,
    isLoading,
    isUpdating,
    error,
  } = useSelector((state) => state.notifications);

  useEffect(() => {
    dispatch(fetchNotifications());

    return () => {
      dispatch(clearNotificationError());
    };
  }, [dispatch]);

  const handleMarkRead = (notification) => {
    if (!notification.isRead) {
      dispatch(markNotificationRead(notification._id));
    }
  };

  const handleMarkAllRead = () => {
    if (unreadCount > 0) {
      dispatch(markAllRead());
    }
  };

  const handleDelete = (notificationId) => {
    dispatch(removeNotification(notificationId));
  };

  const handleClearAll = () => {
    if (notifications.length === 0) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete all notifications?"
    );

    if (confirmed) {
      dispatch(removeAllNotifications());
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 flex items-center gap-2 text-[#66734A]">
            <Bell size={19} />
            <span className="text-xs font-semibold uppercase tracking-[0.15em]">
              Your Account
            </span>
          </div>

          <h1 className="text-2xl font-semibold text-[#292B25]">
            Notifications
          </h1>

          <p className="mt-2 text-sm text-[#77776F]">
            Stay updated with your latest account activity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleMarkAllRead}
            disabled={unreadCount === 0 || isUpdating}
            className="flex items-center gap-2 border border-[#DED7CB] px-4 py-2.5 text-xs font-medium text-[#292B25] transition hover:bg-[#F3EDE3] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <CheckCheck size={15} />
            Mark all as read
          </button>

          <button
            type="button"
            onClick={handleClearAll}
            disabled={notifications.length === 0 || isUpdating}
            className="flex items-center gap-2 border border-[#DED7CB] px-4 py-2.5 text-xs font-medium text-[#C44D4D] transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 size={15} />
            Clear all
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="border border-[#DED7CB] bg-white px-4 py-3">
          <p className="text-xs text-[#77776F]">Total notifications</p>
          <p className="mt-1 text-xl font-semibold text-[#292B25]">
            {notifications.length}
          </p>
        </div>

        <div className="border border-[#DED7CB] bg-white px-4 py-3">
          <p className="text-xs text-[#77776F]">Unread notifications</p>
          <p className="mt-1 text-xl font-semibold text-[#66734A]">
            {unreadCount}
          </p>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-5 flex items-center justify-between gap-3 border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-[#C44D4D]">{error}</p>
          <button
            type="button"
            onClick={() => dispatch(fetchNotifications())}
            className="shrink-0 text-xs font-semibold text-[#C44D4D] underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading */}
      {isLoading ? (
        <div className="flex min-h-64 items-center justify-center">
          <LoaderCircle
            size={28}
            className="animate-spin text-[#66734A]"
          />
        </div>
      ) : notifications.length === 0 ? (
        /* Empty State */
        <div className="flex min-h-72 flex-col items-center justify-center border border-dashed border-[#DED7CB] bg-white px-5 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#F3EDE3] text-[#66734A]">
            <Inbox size={28} />
          </div>

          <h2 className="text-base font-semibold text-[#292B25]">
            You're all caught up
          </h2>

          <p className="mt-2 max-w-sm text-sm text-[#77776F]">
            You don't have any notifications right now. We'll show
            important updates here when they're available.
          </p>
        </div>
      ) : (
        /* Notification List */
        <div className="border border-[#DED7CB] bg-white">
          <div className="flex items-center justify-between border-b border-[#DED7CB] px-5 py-4">
            <h2 className="text-sm font-semibold text-[#292B25]">
              Recent Activity
            </h2>

            <span className="text-xs text-[#77776F]">
              {notifications.length} notifications
            </span>
          </div>

          <div className="divide-y divide-[#EEE9E0]">
            {notifications.map((notification) => {
              const Icon =
                notificationIcons[notification.type] || Info;

              return (
                <article
                  key={notification._id}
                  className={`flex gap-4 px-5 py-5 transition hover:bg-[#FAF8F4] sm:px-6 ${
                    !notification.isRead ? "bg-[#F3EDE3]/30" : ""
                  }`}
                >
                  <div className="relative flex h-11 w-11 shrink-0 items-center justify-center bg-[#F3EDE3] text-[#66734A]">
                    <Icon size={19} />

                    {!notification.isRead && (
                      <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#66734A]" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-[#292B25]">
                        {notification.title}
                      </h3>

                      {!notification.isRead && (
                        <span className="bg-[#66734A]/10 px-2 py-0.5 text-[10px] font-medium text-[#66734A]">
                          New
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-sm leading-6 text-[#77776F]">
                      {notification.message}
                    </p>

                    {notification.relatedOrder && (
                      <p className="mt-2 text-xs text-[#66734A]">
                        Order:{" "}
                        {notification.relatedOrder.orderNumber}
                      </p>
                    )}

                    <p className="mt-2 text-[11px] text-[#99958D]">
                      {formatDate(notification.createdAt)}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-4">
                      {!notification.isRead && (
                        <button
                          type="button"
                          onClick={() => handleMarkRead(notification)}
                          disabled={isUpdating}
                          className="text-xs font-medium text-[#66734A] hover:underline disabled:opacity-50"
                        >
                          Mark as read
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDelete(notification._id)}
                        disabled={isUpdating}
                        className="text-xs font-medium text-[#C44D4D] hover:underline disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default NotificationsPage;
