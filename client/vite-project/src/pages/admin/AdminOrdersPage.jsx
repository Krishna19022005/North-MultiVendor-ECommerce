
import { useCallback, useEffect, useState } from "react";
import {
  Search,
  Eye,
  RefreshCw,
  ShoppingBag,
  IndianRupee,
  Clock,
  CheckCircle,
  XCircle,
  Truck,
  Package,
  X,
  MapPin,
  User,
  Store,
  CreditCard,
  CalendarDays,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

import {
  getAdminOrders,
  getAdminOrderStats,
  getAdminOrderDetails,
  updateAdminOrderStatus
} from "../../features/admin/adminOrderApi";

const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled"
];

const PAYMENT_STATUSES = [
  "pending",
  "paid",
  "failed",
  "refunded"
];

const formatCurrency = (amount = 0) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(amount);

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
};

const formatDateTime = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short"
  });
};

const capitalize = (value = "") =>
  value.charAt(0).toUpperCase() + value.slice(1);

const statusClasses = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-blue-100 text-blue-800",
  processing: "bg-indigo-100 text-indigo-800",
  shipped: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
  paid: "bg-green-100 text-green-800",
  failed: "bg-red-100 text-red-800",
  refunded: "bg-purple-100 text-purple-800"
};

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
        statusClasses[status] ||
        "bg-gray-100 text-gray-700"
      }`}
    >
      {capitalize(status || "unknown")}
    </span>
  );
}

function StatCard({ title, value, icon: Icon, subtitle }) {
  return (
    <div className="rounded-xl border border-[#DED7CB] bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-[#77776F]">{title}</p>

        <div className="rounded-lg bg-[#F3EDE3] p-2 text-[#66734A]">
          <Icon size={19} />
        </div>
      </div>

      <p className="mt-3 text-2xl font-semibold text-[#292B25]">
        {value}
      </p>

      {subtitle && (
        <p className="mt-1 text-xs text-[#77776F]">
          {subtitle}
        </p>
      )}
    </div>
  );
}

// =====================================================
// ORDER DETAILS MODAL
// =====================================================

function OrderDetailsModal({
  order,
  onClose,
  onStatusUpdate,
  updating
}) {
  const [newStatus, setNewStatus] = useState(order.orderStatus);
  const [error, setError] = useState("");

  useEffect(() => {
    setNewStatus(order.orderStatus);
    setError("");
  }, [order]);

  const isFinal =
    order.orderStatus === "cancelled" ||
    order.orderStatus === "delivered";

  const isPaid = order.paymentStatus === "paid";

  const canCancel =
    !isPaid &&
    order.orderStatus !== "cancelled" &&
    order.orderStatus !== "delivered";

  const handleUpdate = async () => {
    if (newStatus === order.orderStatus) return;

    if (newStatus === "cancelled" && !canCancel) {
      setError("This order cannot be cancelled.");
      return;
    }

    try {
      setError("");
      await onStatusUpdate(order._id, newStatus);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to update order status."
      );
    }
  };

  const address = order.shippingAddress || {};

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-5">
      <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-xl">

        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#DED7CB] bg-white p-5">
          <div>
            <h2 className="text-lg font-semibold text-[#292B25]">
              Order Details
            </h2>

            <p className="mt-1 text-sm text-[#77776F]">
              {order.orderNumber}
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-[#77776F] hover:bg-[#F3EDE3]"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-6 p-5">

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Order summary */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-[#F8F6F2] p-4">
              <p className="text-xs text-[#77776F]">Order status</p>
              <div className="mt-2">
                <StatusBadge status={order.orderStatus} />
              </div>
            </div>

            <div className="rounded-xl bg-[#F8F6F2] p-4">
              <p className="text-xs text-[#77776F]">Payment status</p>
              <div className="mt-2">
                <StatusBadge status={order.paymentStatus} />
              </div>
            </div>

            <div className="rounded-xl bg-[#F8F6F2] p-4">
              <p className="text-xs text-[#77776F]">Order date</p>
              <p className="mt-2 font-medium text-[#292B25]">
                {formatDateTime(order.createdAt)}
              </p>
            </div>
          </div>

          {/* Customer and payment */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

            <section className="rounded-xl border border-[#DED7CB] p-4">
              <div className="mb-3 flex items-center gap-2">
                <User size={18} className="text-[#66734A]" />
                <h3 className="font-semibold text-[#292B25]">
                  Customer
                </h3>
              </div>

              <p className="font-medium text-[#292B25]">
                {order.user?.name || "Unknown customer"}
              </p>

              <p className="mt-1 break-all text-sm text-[#77776F]">
                {order.user?.email || "—"}
              </p>
            </section>

            <section className="rounded-xl border border-[#DED7CB] p-4">
              <div className="mb-3 flex items-center gap-2">
                <CreditCard size={18} className="text-[#66734A]" />
                <h3 className="font-semibold text-[#292B25]">
                  Payment
                </h3>
              </div>

              <div className="space-y-2 text-sm">
                <p className="flex justify-between gap-3">
                  <span className="text-[#77776F]">Method</span>
                  <span className="font-medium">
                    {order.paymentMethod?.toUpperCase()}
                  </span>
                </p>

                <p className="flex justify-between gap-3">
                  <span className="text-[#77776F]">Payment ID</span>
                  <span className="max-w-[60%] break-all text-right">
                    {order.paymentId || "—"}
                  </span>
                </p>

                <p className="flex justify-between gap-3">
                  <span className="text-[#77776F]">Refund status</span>
                  <span>
                    {order.refundStatus
                      ? capitalize(order.refundStatus)
                      : "—"}
                  </span>
                </p>
              </div>
            </section>
          </div>

          {/* Shipping address */}
          <section className="rounded-xl border border-[#DED7CB] p-4">
            <div className="mb-3 flex items-center gap-2">
              <MapPin size={18} className="text-[#66734A]" />
              <h3 className="font-semibold text-[#292B25]">
                Shipping Address
              </h3>
            </div>

            <p className="font-medium text-[#292B25]">
              {address.fullName || "—"}
            </p>

            <p className="mt-1 text-sm leading-6 text-[#77776F]">
              {address.addressLine1}
              {address.addressLine2 && `, ${address.addressLine2}`}
              {address.landmark && `, ${address.landmark}`}
              <br />
              {address.city}, {address.state} - {address.postalCode}
              <br />
              {address.country}
              <br />
              Phone: {address.phone || "—"}
            </p>
          </section>

          {/* Seller orders */}
          <section>
            <div className="mb-3 flex items-center gap-2">
              <Store size={18} className="text-[#66734A]" />
              <h3 className="font-semibold text-[#292B25]">
                Seller Orders & Products
              </h3>
            </div>

            <div className="space-y-4">
              {(order.sellerOrders || []).map((sellerOrder, index) => (
                <div
                  key={sellerOrder._id || index}
                  className="overflow-hidden rounded-xl border border-[#DED7CB]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F8F6F2] p-4">
                    <div>
                      <p className="font-medium text-[#292B25]">
                        {sellerOrder.store?.name || "Store"}
                      </p>

                      <p className="mt-1 text-xs text-[#77776F]">
                        Seller: {sellerOrder.seller?.name || "—"}
                      </p>
                    </div>

                    <StatusBadge status={sellerOrder.status} />
                  </div>

                  <div className="divide-y divide-[#DED7CB]">
                    {(sellerOrder.items || []).map((item, itemIndex) => (
                      <div
                        key={item.product || itemIndex}
                        className="flex items-center gap-3 p-4"
                      >
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-14 w-14 rounded-lg border border-[#DED7CB] object-cover"
                          />
                        ) : (
                          <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-[#F3EDE3] text-[#66734A]">
                            <Package size={20} />
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-[#292B25]">
                            {item.name}
                          </p>

                          <p className="mt-1 text-xs text-[#77776F]">
                            Quantity: {item.quantity}
                          </p>
                        </div>

                        <p className="whitespace-nowrap text-sm font-medium text-[#292B25]">
                          {formatCurrency(
                            item.priceAtPurchase * item.quantity
                          )}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-1 border-t border-[#DED7CB] p-4 text-sm">
                    <p className="flex justify-between">
                      <span className="text-[#77776F]">Subtotal</span>
                      <span>{formatCurrency(sellerOrder.subtotal)}</span>
                    </p>

                    <p className="flex justify-between">
                      <span className="text-[#77776F]">Shipping</span>
                      <span>{formatCurrency(sellerOrder.shippingFee)}</span>
                    </p>

                    {sellerOrder.trackingNumber && (
                      <p className="flex justify-between gap-3">
                        <span className="text-[#77776F]">Tracking number</span>
                        <span className="break-all text-right">
                          {sellerOrder.trackingNumber}
                        </span>
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Total */}
          <section className="rounded-xl bg-[#F3EDE3] p-4">
            <h3 className="mb-3 font-semibold text-[#292B25]">
              Order Breakdown
            </h3>

            <div className="space-y-2 text-sm">
              <p className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </p>

              <p className="flex justify-between">
                <span>Shipping fee</span>
                <span>{formatCurrency(order.shippingFee)}</span>
              </p>

              <p className="flex justify-between">
                <span>Discount</span>
                <span>-{formatCurrency(order.discount)}</span>
              </p>

              <div className="flex justify-between border-t border-[#DED7CB] pt-3 text-base font-semibold">
                <span>Total amount</span>
                <span>{formatCurrency(order.totalAmount)}</span>
              </div>
            </div>
          </section>

          {/* Admin status update */}
          <section className="rounded-xl border border-[#DED7CB] p-4">
            <h3 className="font-semibold text-[#292B25]">
              Manage Order Status
            </h3>

            {isFinal ? (
              <p className="mt-2 text-sm text-[#77776F]">
                This order has reached its final status and cannot be changed.
              </p>
            ) : (
              <>
                <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="min-w-0 flex-1 rounded-lg border border-[#DED7CB] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#66734A]"
                  >
                    {ORDER_STATUSES
                      .filter((status) =>
                        status !== "cancelled" || canCancel
                      )
                      .map((status) => (
                        <option key={status} value={status}>
                          {capitalize(status)}
                        </option>
                      ))}
                  </select>

                  <button
                    onClick={handleUpdate}
                    disabled={
                      updating ||
                      newStatus === order.orderStatus
                    }
                    className="rounded-lg bg-[#66734A] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#56623D] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {updating ? "Updating..." : "Update Status"}
                  </button>
                </div>

                {isPaid && (
                  <p className="mt-2 text-xs text-amber-700">
                    This order is paid. A refund must be processed separately before cancellation.
                  </p>
                )}
              </>
            )}
          </section>

        </div>

        <div className="border-t border-[#DED7CB] p-4 text-right">
          <button
            onClick={onClose}
            className="rounded-lg border border-[#DED7CB] px-5 py-2 text-sm hover:bg-[#F3EDE3]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}


// =====================================================
// MAIN ADMIN ORDERS PAGE
// =====================================================

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);

  const [search, setSearch] = useState("");
  const [orderStatus, setOrderStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [sellerId, setSellerId] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [updating, setUpdating] = useState(false);

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getAdminOrders({
        search: search.trim(),
        orderStatus,
        paymentStatus,
        paymentMethod,
        sellerId: sellerId.trim(),
        from,
        to,
        page,
        limit: 10
      });

      setOrders(result.orders || []);
      setTotal(result.total || 0);
      setPages(Math.max(1, result.pages || 1));

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to fetch orders."
      );
    } finally {
      setLoading(false);
    }
  }, [
    search,
    orderStatus,
    paymentStatus,
    paymentMethod,
    sellerId,
    from,
    to,
    page
  ]);

  const fetchStats = useCallback(async () => {
    try {
      setStatsLoading(true);

      const result = await getAdminOrderStats();
      setStats(result.stats);

    } catch (err) {
      setActionError(
        err.response?.data?.message ||
        "Failed to fetch order statistics."
      );
    } finally {
      setStatsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeout = setTimeout(fetchOrders, 350);
    return () => clearTimeout(timeout);
  }, [fetchOrders]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const refreshAll = async () => {
    await Promise.all([fetchOrders(), fetchStats()]);
  };

  const clearFilters = () => {
    setSearch("");
    setOrderStatus("");
    setPaymentStatus("");
    setPaymentMethod("");
    setSellerId("");
    setFrom("");
    setTo("");
    setPage(1);
  };

  const handleViewOrder = async (orderId) => {
    try {
      setDetailsLoading(true);
      setActionError("");

      const result = await getAdminOrderDetails(orderId);
      setSelectedOrder(result.order);

    } catch (err) {
      setActionError(
        err.response?.data?.message ||
        "Failed to fetch order details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId, status) => {
    try {
      setUpdating(true);
      setActionError("");

      const result = await updateAdminOrderStatus(
        orderId,
        status
      );

      setSelectedOrder(result.order);

      await refreshAll();

    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Failed to update order status.";

      setActionError(message);
      throw err;
    } finally {
      setUpdating(false);
    }
  };

  const hasFilters = Boolean(
    search ||
    orderStatus ||
    paymentStatus ||
    paymentMethod ||
    sellerId ||
    from ||
    to
  );

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[#292B25]">
            Order Management
          </h1>

          <p className="mt-1 text-sm text-[#77776F]">
            Monitor and manage marketplace orders.
          </p>
        </div>

        <button
          onClick={refreshAll}
          className="inline-flex items-center gap-2 rounded-lg border border-[#DED7CB] bg-white px-4 py-2.5 text-sm hover:bg-[#F3EDE3]"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Error */}
      {actionError && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <span>{actionError}</span>

          <button
            onClick={() => setActionError("")}
            className="font-medium underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total Orders"
          value={statsLoading ? "..." : stats?.totalOrders ?? 0}
          icon={ShoppingBag}
          subtitle="All marketplace orders"
        />

        <StatCard
          title="Paid Revenue"
          value={
            statsLoading
              ? "..."
              : formatCurrency(stats?.totalRevenue || 0)
          }
          icon={IndianRupee}
          subtitle="Orders with paid payment status"
        />

        <StatCard
          title="Pending Orders"
          value={statsLoading ? "..." : stats?.pendingOrders ?? 0}
          icon={Clock}
          subtitle="Awaiting order processing"
        />

        <StatCard
          title="Delivered Orders"
          value={statsLoading ? "..." : stats?.deliveredOrders ?? 0}
          icon={CheckCircle}
          subtitle="Successfully delivered"
        />
      </div>

      {/* Additional statistics */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-[#DED7CB] bg-white p-4">
          <p className="text-xs text-[#77776F]">Confirmed</p>
          <p className="mt-2 text-xl font-semibold text-[#292B25]">
            {stats?.confirmedOrders ?? 0}
          </p>
        </div>

        <div className="rounded-xl border border-[#DED7CB] bg-white p-4">
          <p className="text-xs text-[#77776F]">Processing</p>
          <p className="mt-2 text-xl font-semibold text-[#292B25]">
            {stats?.processingOrders ?? 0}
          </p>
        </div>

        <div className="rounded-xl border border-[#DED7CB] bg-white p-4">
          <p className="text-xs text-[#77776F]">Shipped</p>
          <p className="mt-2 text-xl font-semibold text-[#292B25]">
            {stats?.shippedOrders ?? 0}
          </p>
        </div>

        <div className="rounded-xl border border-[#DED7CB] bg-white p-4">
          <p className="text-xs text-[#77776F]">Cancelled</p>
          <p className="mt-2 text-xl font-semibold text-[#292B25]">
            {stats?.cancelledOrders ?? 0}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-[#DED7CB] bg-white p-4">
        <h2 className="mb-4 font-semibold text-[#292B25]">
          Search & Filters
        </h2>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">

          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#77776F]"
            />

            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Order number, customer name or email"
              className="w-full rounded-lg border border-[#DED7CB] py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#66734A]"
            />
          </div>

          <select
            value={orderStatus}
            onChange={(e) => {
              setOrderStatus(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-[#DED7CB] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#66734A]"
          >
            <option value="">All order statuses</option>
            {ORDER_STATUSES.map((status) => (
              <option key={status} value={status}>
                {capitalize(status)}
              </option>
            ))}
          </select>

          <select
            value={paymentStatus}
            onChange={(e) => {
              setPaymentStatus(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-[#DED7CB] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#66734A]"
          >
            <option value="">All payment statuses</option>
            {PAYMENT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {capitalize(status)}
              </option>
            ))}
          </select>

          <select
            value={paymentMethod}
            onChange={(e) => {
              setPaymentMethod(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-[#DED7CB] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#66734A]"
          >
            <option value="">All payment methods</option>
            <option value="cod">Cash on Delivery</option>
            <option value="razorpay">Razorpay</option>
          </select>

          <input
            value={sellerId}
            onChange={(e) => {
              setSellerId(e.target.value);
              setPage(1);
            }}
            placeholder="Filter by seller ID"
            className="rounded-lg border border-[#DED7CB] px-3 py-2.5 text-sm outline-none focus:border-[#66734A]"
          />

          <div className="grid grid-cols-2 gap-2">
            <input
              type="date"
              value={from}
              onChange={(e) => {
                setFrom(e.target.value);
                setPage(1);
              }}
              className="min-w-0 rounded-lg border border-[#DED7CB] px-2 py-2.5 text-sm outline-none focus:border-[#66734A]"
            />

            <input
              type="date"
              value={to}
              min={from || undefined}
              onChange={(e) => {
                setTo(e.target.value);
                setPage(1);
              }}
              className="min-w-0 rounded-lg border border-[#DED7CB] px-2 py-2.5 text-sm outline-none focus:border-[#66734A]"
            />
          </div>
        </div>

        {hasFilters && (
          <button
            onClick={clearFilters}
            className="mt-3 text-sm font-medium text-[#66734A] hover:underline"
          >
            Clear all filters
          </button>
        )}
      </div>

      {/* Orders table */}
      <div className="overflow-hidden rounded-xl border border-[#DED7CB] bg-white">

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DED7CB] p-4">
          <h2 className="font-semibold text-[#292B25]">
            All Orders
          </h2>

          <p className="text-sm text-[#77776F]">
            {total} orders found
          </p>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-[#77776F]">
            Loading orders...
          </div>
        ) : error ? (
          <div className="p-12 text-center text-sm text-red-600">
            {error}

            <button
              onClick={fetchOrders}
              className="ml-2 underline"
            >
              Retry
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="p-12 text-center">
            <ShoppingBag
              size={32}
              className="mx-auto text-[#77776F]"
            />

            <p className="mt-3 font-medium text-[#292B25]">
              No orders found
            </p>

            <p className="mt-1 text-sm text-[#77776F]">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] text-left text-sm">
                <thead className="bg-[#F8F6F2] text-xs uppercase text-[#77776F]">
                  <tr>
                    <th className="px-4 py-3">Order</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Items</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Payment</th>
                    <th className="px-4 py-3">Order Status</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#DED7CB]">
                  {orders.map((order) => {
                    const itemCount = (
                      order.sellerOrders || []
                    ).reduce(
                      (sum, sellerOrder) =>
                        sum +
                        (sellerOrder.items || []).reduce(
                          (itemSum, item) =>
                            itemSum + item.quantity,
                          0
                        ),
                      0
                    );

                    return (
                      <tr
                        key={order._id}
                        className="hover:bg-[#FCFBF9]"
                      >
                        <td className="px-4 py-4">
                          <p className="font-medium text-[#292B25]">
                            {order.orderNumber}
                          </p>

                          <p className="mt-1 text-xs text-[#77776F]">
                            {order._id}
                          </p>
                        </td>

                        <td className="px-4 py-4">
                          <p className="font-medium text-[#292B25]">
                            {order.user?.name || "Unknown"}
                          </p>

                          <p className="mt-1 text-xs text-[#77776F]">
                            {order.user?.email || "—"}
                          </p>
                        </td>

                        <td className="px-4 py-4 text-[#55564F]">
                          {itemCount} items
                        </td>

                        <td className="px-4 py-4 font-medium text-[#292B25]">
                          {formatCurrency(order.totalAmount)}
                        </td>

                        <td className="px-4 py-4">
                          <StatusBadge status={order.paymentStatus} />

                          <p className="mt-1 text-xs text-[#77776F]">
                            {order.paymentMethod?.toUpperCase()}
                          </p>
                        </td>

                        <td className="px-4 py-4">
                          <StatusBadge status={order.orderStatus} />
                        </td>

                        <td className="px-4 py-4 text-[#77776F]">
                          {formatDate(order.createdAt)}
                        </td>

                        <td className="px-4 py-4">
                          <button
                            onClick={() =>
                              handleViewOrder(order._id)
                            }
                            className="inline-flex items-center gap-2 rounded-lg border border-[#DED7CB] px-3 py-2 text-sm text-[#66734A] hover:bg-[#F3EDE3]"
                          >
                            <Eye size={15} />
                            View
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DED7CB] p-4">
              <p className="text-sm text-[#77776F]">
                Showing page {page} of {pages}
              </p>

              <div className="flex items-center gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#DED7CB] px-3 py-2 text-sm disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                <button
                  disabled={page >= pages}
                  onClick={() => setPage((p) => p + 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#DED7CB] px-3 py-2 text-sm disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Order Details */}
      {selectedOrder && (
        <OrderDetailsModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onStatusUpdate={handleStatusUpdate}
          updating={updating}
        />
      )}

      {detailsLoading && (
        <div className="fixed bottom-5 right-5 z-50 rounded-lg bg-[#292B25] px-4 py-3 text-sm text-white">
          Loading order details...
        </div>
      )}
    </div>
  );
}
