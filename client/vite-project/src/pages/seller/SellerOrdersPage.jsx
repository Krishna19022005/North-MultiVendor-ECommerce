
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Package,
  Clock,
  Truck,
  CheckCircle,
  LoaderCircle,
  Eye,
  RefreshCw,
} from "lucide-react";

import { getSellerOrders } from "../../features/seller/sellerOrderApi";

const statusStyles = {
  pending: "bg-amber-50 text-amber-700",
  confirmed: "bg-blue-50 text-blue-700",
  processing: "bg-indigo-50 text-indigo-700",
  shipped: "bg-purple-50 text-purple-700",
  delivered: "bg-green-50 text-green-700",
  cancelled: "bg-red-50 text-red-700",
};

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount || 0);
}

function formatDate(date) {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function SellerOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrders = async () => {
    try {
      setError("");
      setLoading(true);

      const response = await getSellerOrders();
      setOrders(response.orders || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load seller orders."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Extract this seller's sub-order from each parent order.
  const sellerOrderRows = useMemo(() => {
    return orders
      .map((order) => {
        const sellerOrder = order.sellerOrders?.[0];

        if (!sellerOrder) return null;

        return {
          ...sellerOrder,
          parentOrderId: order._id,
          orderNumber: order.orderNumber,
          customerName: order.user?.name || "Customer",
          createdAt: order.createdAt,
          paymentStatus: order.paymentStatus,
          paymentMethod: order.paymentMethod,
        };
      })
      .filter(Boolean);
  }, [orders]);

  const filteredOrders = useMemo(() => {
    return sellerOrderRows.filter((order) => {
      const matchesStatus =
        status === "all" || order.status === status;

      const searchValue = search.trim().toLowerCase();

      const matchesSearch =
        !searchValue ||
        order.orderNumber?.toLowerCase().includes(searchValue) ||
        order.customerName?.toLowerCase().includes(searchValue) ||
        order.trackingNumber?.toLowerCase().includes(searchValue);

      return matchesStatus && matchesSearch;
    });
  }, [sellerOrderRows, search, status]);

  const stats = [
    {
      label: "Total Orders",
      value: sellerOrderRows.length,
      icon: Package,
      color: "text-[#66734A]",
      background: "bg-[#F3EDE3]",
    },
    {
      label: "Pending",
      value: sellerOrderRows.filter(
        (order) => ["pending", "confirmed"].includes(order.status)
      ).length,
      icon: Clock,
      color: "text-amber-600",
      background: "bg-amber-50",
    },
    {
      label: "Processing",
      value: sellerOrderRows.filter(
        (order) => order.status === "processing"
      ).length,
      icon: RefreshCw,
      color: "text-indigo-600",
      background: "bg-indigo-50",
    },
    {
      label: "Shipped",
      value: sellerOrderRows.filter(
        (order) => order.status === "shipped"
      ).length,
      icon: Truck,
      color: "text-purple-600",
      background: "bg-purple-50",
    },
    {
      label: "Delivered",
      value: sellerOrderRows.filter(
        (order) => order.status === "delivered"
      ).length,
      icon: CheckCircle,
      color: "text-green-600",
      background: "bg-green-50",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl pb-10">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#66734A]">
            Order Management
          </p>

          <h1 className="mt-2 text-3xl font-semibold text-[#292B25]">
            Orders
          </h1>

          <p className="mt-2 text-sm text-[#77776F]">
            Manage and track your customer orders.
          </p>
        </div>

        <button
          onClick={fetchOrders}
          disabled={loading}
          className="flex items-center gap-2 border border-[#DED7CB] bg-white px-4 py-3 text-sm text-[#292B25] hover:bg-[#FAF9F6] disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="mb-7 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="border border-[#DED7CB] bg-white p-4 sm:p-5"
            >
              <div className={`mb-4 flex size-10 items-center justify-center ${stat.background}`}>
                <Icon size={19} className={stat.color} />
              </div>

              <p className="text-xs text-[#77776F]">
                {stat.label}
              </p>

              <p className="mt-1 text-2xl font-semibold text-[#292B25]">
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#99968D]"
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order number, customer or tracking number..."
            className="w-full border border-[#DED7CB] bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-[#66734A]"
          />
        </div>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="border border-[#DED7CB] bg-white px-4 py-3 text-sm text-[#292B25] outline-none focus:border-[#66734A]"
        >
          <option value="all">All Orders</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="processing">Processing</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {error && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
          <button
            onClick={fetchOrders}
            className="font-medium underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Orders Table */}
      <div className="overflow-hidden border border-[#DED7CB] bg-white">
        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <LoaderCircle
              size={32}
              className="animate-spin text-[#66734A]"
            />
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <Package size={38} className="text-[#99968D]" />

            <h3 className="mt-4 font-semibold text-[#292B25]">
              No orders found
            </h3>

            <p className="mt-2 text-sm text-[#77776F]">
              {search || status !== "all"
                ? "Try changing your search or filters."
                : "Orders containing your products will appear here."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="border-b border-[#DED7CB] bg-[#FAF9F6]">
                <tr className="text-xs uppercase tracking-wide text-[#77776F]">
                  <th className="px-5 py-4 font-medium">Order</th>
                  <th className="px-5 py-4 font-medium">Customer</th>
                  <th className="px-5 py-4 font-medium">Date</th>
                  <th className="px-5 py-4 font-medium">Items</th>
                  <th className="px-5 py-4 font-medium">Subtotal</th>
                  <th className="px-5 py-4 font-medium">Payment</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 font-medium">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#DED7CB]">
                {filteredOrders.map((order) => (
                  <tr
                    key={order.parentOrderId}
                    className="text-sm text-[#292B25] hover:bg-[#FAF9F6]"
                  >
                    <td className="px-5 py-4 font-medium">
                      {order.orderNumber}
                    </td>

                    <td className="px-5 py-4">
                      {order.customerName}
                    </td>

                    <td className="px-5 py-4 text-[#77776F]">
                      {formatDate(order.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      {order.items?.reduce(
                        (total, item) => total + item.quantity,
                        0
                      ) || 0}
                    </td>

                    <td className="px-5 py-4 font-medium">
                      {formatCurrency(order.subtotal)}
                    </td>

                    <td className="px-5 py-4">
                      <span className="capitalize">
                        {order.paymentStatus}
                      </span>
                      <p className="text-xs text-[#77776F] uppercase">
                        {order.paymentMethod}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-medium capitalize ${
                          statusStyles[order.status] ||
                          "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <Link
                        to={`/seller/orders/${order.parentOrderId}`}
                        className="inline-flex items-center gap-2 text-[#66734A] hover:underline"
                      >
                        <Eye size={16} />
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="mt-4 text-xs text-[#77776F]">
        Showing {filteredOrders.length} of {sellerOrderRows.length} orders
      </p>
    </div>
  );
}

export default SellerOrdersPage;
