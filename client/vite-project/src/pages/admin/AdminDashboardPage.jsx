
import { useCallback, useEffect, useState } from "react";
import {
  RefreshCw,
  Users,
  Store,
  Package,
  ShoppingCart,
  Wallet,
  UserRound,
  Clock3,
  CheckCircle2,
  XCircle,
  ArrowUpRight,
  AlertCircle,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import {
  getAdminOverview,
  getAdminSalesChart,
  getAdminRecentOrders,
  getAdminTopProducts,
  getAdminRecentUsers,
  getAdminSellerStats,
} from "../../features/admin/adminDashboardApi";

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const orderStatusStyles = {
  pending: "bg-amber-50 text-amber-700",
  confirmed: "bg-blue-50 text-blue-700",
  processing: "bg-indigo-50 text-indigo-700",
  shipped: "bg-purple-50 text-purple-700",
  delivered: "bg-green-50 text-green-700",
  cancelled: "bg-red-50 text-red-700",
};

function AdminDashboardPage() {
  const [overview, setOverview] = useState(null);
  const [sales, setSales] = useState([]);
  const [orders, setOrders] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);
  const [sellerStats, setSellerStats] = useState({
    pending: 0,
    approved: 0,
    rejected: 0,
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      setError("");

      const [
        overviewResponse,
        salesResponse,
        ordersResponse,
        productsResponse,
        usersResponse,
        sellerStatsResponse,
      ] = await Promise.all([
        getAdminOverview(),
        getAdminSalesChart(),
        getAdminRecentOrders(),
        getAdminTopProducts(),
        getAdminRecentUsers(),
        getAdminSellerStats(),
      ]);

      setOverview(overviewResponse.overview || null);
      setSales(salesResponse.chartData || []);
      setOrders(ordersResponse.orders || []);
      setTopProducts(productsResponse.products || []);
      setRecentUsers(usersResponse.users || []);
      setSellerStats(
        sellerStatsResponse.sellerStats || {
          pending: 0,
          approved: 0,
          rejected: 0,
        }
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load admin dashboard."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#DED7CB] border-t-[#66734A]" />
      </div>
    );
  }

  const metricCards = [
    {
      title: "Total Users",
      value: overview?.totalUsers,
      icon: Users,
      description: `${overview?.totalCustomers || 0} customers`,
    },
    {
      title: "Total Sellers",
      value: overview?.totalSellers,
      icon: Store,
      description: "Registered sellers",
    },
    {
      title: "Total Products",
      value: overview?.totalProducts,
      icon: Package,
      description: `${overview?.activeProducts || 0} active products`,
    },
    {
      title: "Total Orders",
      value: overview?.totalOrders,
      icon: ShoppingCart,
      description: "All marketplace orders",
    },
    {
      title: "Total Revenue",
      value: formatCurrency(overview?.totalRevenue),
      icon: Wallet,
      description: "Paid orders",
      isCurrency: true,
    },
    {
      title: "Pending Applications",
      value: overview?.pendingApplications,
      icon: Clock3,
      description: "Awaiting admin review",
      warning: true,
    },
  ];

  return (
    <div className="space-y-7">
      {/* Page header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-1 text-sm text-[#77776F]">
            Administration / Overview
          </p>

          <h1 className="text-2xl font-semibold text-[#292B25]">
            Dashboard Overview
          </h1>

          <p className="mt-1 text-sm text-[#77776F]">
            Monitor your marketplace performance and activity.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchDashboard(false)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#DED7CB] bg-white px-4 py-2.5 text-sm font-medium text-[#292B25] hover:bg-[#F3EDE3] disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh data
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-medium">Dashboard data could not be loaded</p>
            <p className="mt-1">{error}</p>
            <button
              type="button"
              onClick={() => fetchDashboard()}
              className="mt-2 font-semibold underline"
            >
              Try again
            </button>
          </div>
        </div>
      )}

      {/* Metric cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {metricCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-xl border border-[#DED7CB] bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#77776F]">
                  {card.title}
                </p>

                <div
                  className={`rounded-lg p-2.5 ${
                    card.warning
                      ? "bg-amber-50 text-amber-700"
                      : "bg-[#F3EDE3] text-[#66734A]"
                  }`}
                >
                  <Icon size={20} />
                </div>
              </div>

              <p className="mt-4 text-2xl font-semibold text-[#292B25]">
                {card.value ?? 0}
              </p>

              <p className="mt-1 text-xs text-[#77776F]">
                {card.description}
              </p>
            </div>
          );
        })}
      </section>

      {/* Sales chart and seller applications */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.6fr_1fr]">
        <div className="rounded-xl border border-[#DED7CB] bg-white p-5">
          <div className="mb-6">
            <h2 className="font-semibold text-[#292B25]">
              Sales overview
            </h2>
            <p className="mt-1 text-sm text-[#77776F]">
              Revenue from paid orders over the last seven days.
            </p>
          </div>

          {sales.length === 0 ? (
            <EmptyState message="No sales data available." />
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart
                data={sales}
                margin={{ top: 10, right: 10, left: 5, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="adminRevenueGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="#66734A"
                      stopOpacity={0.25}
                    />
                    <stop
                      offset="95%"
                      stopColor="#66734A"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#EAE5DC"
                />

                <XAxis
                  dataKey="date"
                  tickFormatter={(value) =>
                    new Date(`${value}T00:00:00Z`).toLocaleDateString(
                      "en-IN",
                      { day: "numeric", month: "short", timeZone: "UTC" }
                    )
                  }
                  tick={{ fontSize: 11, fill: "#77776F" }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  tickFormatter={(value) =>
                    `₹${Number(value).toLocaleString("en-IN")}`
                  }
                  tick={{ fontSize: 11, fill: "#77776F" }}
                  axisLine={false}
                  tickLine={false}
                  width={75}
                />

                <Tooltip
                  formatter={(value, name) => [
                    name === "Revenue" ? formatCurrency(value) : value,
                    name,
                  ]}
                  labelFormatter={(value) => formatDate(value)}
                  contentStyle={{
                    border: "1px solid #DED7CB",
                    borderRadius: "10px",
                    fontSize: "12px",
                  }}
                />

                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue"
                  stroke="#66734A"
                  strokeWidth={2.5}
                  fill="url(#adminRevenueGradient)"
                  activeDot={{ r: 5 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="rounded-xl border border-[#DED7CB] bg-white p-5">
          <div className="mb-6">
            <h2 className="font-semibold text-[#292B25]">
              Seller applications
            </h2>
            <p className="mt-1 text-sm text-[#77776F]">
              Application review status.
            </p>
          </div>

          <div className="space-y-5">
            <SellerStatRow
              label="Pending"
              value={sellerStats.pending}
              icon={Clock3}
              color="bg-amber-500"
            />

            <SellerStatRow
              label="Approved"
              value={sellerStats.approved}
              icon={CheckCircle2}
              color="bg-green-600"
            />

            <SellerStatRow
              label="Rejected"
              value={sellerStats.rejected}
              icon={XCircle}
              color="bg-red-500"
            />
          </div>

          <div className="mt-7 rounded-lg bg-[#F8F6F1] p-4">
            <p className="text-xs text-[#77776F]">
              Total applications
            </p>

            <p className="mt-1 text-2xl font-semibold text-[#292B25]">
              {sellerStats.pending +
                sellerStats.approved +
                sellerStats.rejected}
            </p>
          </div>
        </div>
      </section>

      {/* Recent orders */}
      <section className="overflow-hidden rounded-xl border border-[#DED7CB] bg-white">
        <div className="flex items-center justify-between border-b border-[#DED7CB] p-5">
          <div>
            <h2 className="font-semibold text-[#292B25]">
              Recent orders
            </h2>
            <p className="mt-1 text-sm text-[#77776F]">
              Latest marketplace orders.
            </p>
          </div>

          <a
            href="/admin/orders"
            className="inline-flex items-center gap-1 text-sm font-medium text-[#66734A] hover:underline"
          >
            View all
            <ArrowUpRight size={15} />
          </a>
        </div>

        {orders.length === 0 ? (
          <EmptyState message="No orders have been placed yet." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead className="bg-[#F8F6F1] text-xs uppercase tracking-wide text-[#77776F]">
                <tr>
                  <th className="px-5 py-4 font-medium">Order</th>
                  <th className="px-5 py-4 font-medium">Customer</th>
                  <th className="px-5 py-4 font-medium">Date</th>
                  <th className="px-5 py-4 font-medium">Amount</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#EAE5DC]">
                {orders.map((order) => (
                  <tr key={order._id}>
                    <td className="px-5 py-4 text-sm font-medium text-[#292B25]">
                      {order.orderNumber || order._id}
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-[#292B25]">
                        {order.user?.name || "Unknown customer"}
                      </p>
                      <p className="text-xs text-[#77776F]">
                        {order.user?.email || ""}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-[#77776F]">
                      {formatDate(order.createdAt)}
                    </td>

                    <td className="px-5 py-4 text-sm font-medium text-[#292B25]">
                      {formatCurrency(order.totalAmount)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          orderStatusStyles[order.orderStatus] ||
                          "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {order.orderStatus || "Unknown"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Top products and recent users */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <div className="rounded-xl border border-[#DED7CB] bg-white p-5">
          <div className="mb-5">
            <h2 className="font-semibold text-[#292B25]">
              Top-selling products
            </h2>
            <p className="mt-1 text-sm text-[#77776F]">
              Best-performing products by units sold.
            </p>
          </div>

          {topProducts.length === 0 ? (
            <EmptyState message="No product sales data available." />
          ) : (
            <div className="space-y-4">
              {topProducts.map((product, index) => (
                <div
                  key={product._id || index}
                  className="flex items-center gap-3"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F3EDE3] text-xs font-semibold text-[#66734A]">
                    {index + 1}
                  </div>

                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[#F3EDE3]">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[#A7A397]">
                        <Package size={19} />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[#292B25]">
                      {product.name}
                    </p>
                    <p className="mt-1 text-xs text-[#77776F]">
                      {product.totalSold} units sold
                    </p>
                  </div>

                  <p className="shrink-0 text-sm font-semibold text-[#292B25]">
                    {formatCurrency(product.revenue)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-[#DED7CB] bg-white p-5">
          <div className="mb-5">
            <h2 className="font-semibold text-[#292B25]">
              Recently registered users
            </h2>
            <p className="mt-1 text-sm text-[#77776F]">
              Latest marketplace registrations.
            </p>
          </div>

          {recentUsers.length === 0 ? (
            <EmptyState message="No registered users found." />
          ) : (
            <div className="space-y-4">
              {recentUsers.map((user) => (
                <div
                  key={user._id}
                  className="flex items-center gap-3"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F3EDE3] text-[#66734A]">
                    <UserRound size={19} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[#292B25]">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-[#77776F]">
                      {user.email}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs font-medium capitalize text-[#66734A]">
                      {user.roles?.join(", ") || "User"}
                    </p>
                    <p className="mt-1 text-xs text-[#77776F]">
                      {formatDate(user.createdAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

const SellerStatRow = ({ label, value, icon: Icon, color }) => (
  <div className="flex items-center gap-3">
    <div className={`rounded-lg p-2 text-white ${color}`}>
      <Icon size={17} />
    </div>

    <p className="flex-1 text-sm text-[#77776F]">{label}</p>

    <p className="text-lg font-semibold text-[#292B25]">
      {value || 0}
    </p>
  </div>
);

const EmptyState = ({ message }) => (
  <div className="py-10 text-center text-sm text-[#77776F]">
    {message}
  </div>
);

export default AdminDashboardPage;
