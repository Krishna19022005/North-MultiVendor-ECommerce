
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  Package,
  CalendarDays,
  ChevronRight,
  Loader2,
  ShoppingBag,
  XCircle,
} from "lucide-react";

import {
  fetchMyOrders,
  cancelCustomerOrder,
  clearOrderMessages,
} from "../../features/orders/orderSlice";

const statusStyles = {
  pending: "bg-amber-50 text-amber-700",
  confirmed: "bg-blue-50 text-blue-700",
  processing: "bg-purple-50 text-purple-700",
  shipped: "bg-indigo-50 text-indigo-700",
  delivered: "bg-green-50 text-green-700",
  cancelled: "bg-red-50 text-red-700",
};

const paymentStyles = {
  pending: "bg-amber-50 text-amber-700",
  paid: "bg-green-50 text-green-700",
  failed: "bg-red-50 text-red-700",
  refunded: "bg-blue-50 text-blue-700",
};

const formatDate = (date) => {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount || 0);
};

const formatStatus = (status = "") => {
  return status.charAt(0).toUpperCase() + status.slice(1);
};

function OrdersPage() {
  const dispatch = useDispatch();

  const {
    orders,
    isLoading,
    isCancelling,
    error,
    successMessage,
  } = useSelector((state) => state.orders);

  useEffect(() => {
    dispatch(fetchMyOrders());

    return () => {
      dispatch(clearOrderMessages());
    };
  }, [dispatch]);

  const handleCancelOrder = async (orderId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this order?"
    );

    if (!confirmed) return;

    try {
      await dispatch(cancelCustomerOrder(orderId)).unwrap();
    } catch {
      // Redux stores the API error.
    }
  };

  const canCancel = (order) => {
    return (
      ["pending", "confirmed"].includes(order.orderStatus) &&
      order.paymentStatus !== "paid"
    );
  };

  const getProductCount = (order) => {
    return order.sellerOrders.reduce(
      (total, sellerOrder) =>
        total +
        sellerOrder.items.reduce(
          (count, item) => count + item.quantity,
          0
        ),
      0
    );
  };

  return (
    <main className="min-h-screen bg-[#F3EDE3]">
      {/* Page Header */}
      <section className="border-b border-[#DED7CB] bg-white">
        <div className="mx-auto max-w-[1200px] px-6 py-12 sm:px-10">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#66734A]">
            Your Account
          </p>

          <h1 className="mt-3 text-3xl font-semibold text-[#292B25] sm:text-4xl">
            My Orders
          </h1>

          <p className="mt-3 text-sm text-[#77776F]">
            View and track your purchases.
          </p>
        </div>
      </section>

      {/* Orders Content */}
      <section className="mx-auto max-w-[1200px] px-6 py-12 sm:px-10">
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-[#292B25]">
            Order History
          </h2>

          <p className="mt-1 text-sm text-[#77776F]">
            {orders.length} {orders.length === 1 ? "order" : "orders"} found
          </p>
        </div>

        {/* Success Message */}
        {successMessage && (
          <div
            role="status"
            className="mb-6 border border-green-200 bg-green-50 p-4 text-sm text-green-700"
          >
            {successMessage}
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div
            role="alert"
            className="mb-6 border border-red-200 bg-red-50 p-4 text-sm text-red-600"
          >
            {error}
          </div>
        )}

        {/* Loading */}
        {isLoading ? (
          <div className="flex min-h-64 items-center justify-center">
            <Loader2
              size={32}
              className="animate-spin text-[#66734A]"
            />
          </div>
        ) : orders.length === 0 ? (
          /* Empty State */
          <div className="border border-dashed border-[#CFC5B5] bg-white px-6 py-16 text-center">
            <div className="mx-auto grid size-16 place-items-center rounded-full bg-[#EEF0E8] text-[#66734A]">
              <ShoppingBag size={28} />
            </div>

            <h3 className="mt-5 text-lg font-semibold text-[#292B25]">
              No orders yet
            </h3>

            <p className="mt-2 text-sm text-[#77776F]">
              Your purchases will appear here.
            </p>

            <Link
              to="/shop"
              className="mt-6 inline-flex rounded-lg bg-[#66734A] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#56633D]"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          /* Order Cards */
          <div className="space-y-5">
            {orders.map((order) => (
              <article
                key={order._id}
                className="border border-[#DED7CB] bg-white"
              >
                {/* Order Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DED7CB] p-5 sm:p-6">
                  <div>
                    <p className="text-xs text-[#77776F]">
                      Order Number
                    </p>

                    <h3 className="mt-1 font-semibold text-[#292B25]">
                      {order.orderNumber}
                    </h3>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                      statusStyles[order.orderStatus] ||
                      "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {formatStatus(order.orderStatus)}
                  </span>
                </div>

                {/* Order Information */}
                <div className="grid gap-6 p-5 sm:grid-cols-3 sm:p-6">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#77776F]">
                      <CalendarDays size={15} />
                      Order Date
                    </div>

                    <p className="mt-2 text-sm font-medium text-[#292B25]">
                      {formatDate(order.createdAt)}
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#77776F]">
                      <Package size={15} />
                      Products
                    </div>

                    <p className="mt-2 text-sm font-medium text-[#292B25]">
                      {getProductCount(order)} items
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-[#77776F]">
                      Total Amount
                    </p>

                    <p className="mt-2 text-lg font-semibold text-[#292B25]">
                      {formatCurrency(order.totalAmount)}
                    </p>
                  </div>
                </div>

                {/* Payment Information */}
                <div className="flex flex-wrap items-center gap-3 border-t border-[#DED7CB] px-5 py-4 sm:px-6">
                  <span className="text-xs text-[#77776F]">
                    Payment:
                  </span>

                  <span className="text-xs font-medium uppercase text-[#292B25]">
                    {order.paymentMethod}
                  </span>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      paymentStyles[order.paymentStatus] ||
                      "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {formatStatus(order.paymentStatus)}
                  </span>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#DED7CB] p-5 sm:px-6">
                  <Link
                    to={`/orders/${order._id}`}
                    className="inline-flex items-center gap-2 text-sm font-medium text-[#66734A] transition hover:text-[#292B25]"
                  >
                    View Order Details
                    <ChevronRight size={17} />
                  </Link>

                  {canCancel(order) && (
                    <button
                      type="button"
                      onClick={() => handleCancelOrder(order._id)}
                      disabled={isCancelling}
                      className="inline-flex items-center gap-2 text-sm font-medium text-red-500 transition hover:text-red-700 disabled:opacity-50"
                    >
                      {isCancelling ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <XCircle size={16} />
                      )}

                      Cancel Order
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default OrdersPage;
