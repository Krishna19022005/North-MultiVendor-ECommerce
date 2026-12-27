
import { useCallback, useEffect, useState } from "react";
import {
  IndianRupee,
  Package,
  ShoppingBag,
  Clock,
  TrendingUp,
  AlertTriangle,
  RefreshCw,
  LoaderCircle,
  Store,
  ArrowUpRight,
  Boxes,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import {
  getSellerDashboardOverview,
  getSellerSalesChart,
  getSellerRecentOrders,
  getSellerTopProducts,
  getSellerLowStockProducts,
  getSellerOrderStats,
} from "../../features/seller/sellerDashboardApi";

const COLORS = [
  "#66734A",
  "#D3A65A",
  "#7896A5",
  "#B77C70",
  "#9A8BB5",
  "#A7A296",
];

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const statusStyles = {
  pending: "bg-amber-50 text-amber-700",
  confirmed: "bg-blue-50 text-blue-700",
  processing: "bg-indigo-50 text-indigo-700",
  shipped: "bg-purple-50 text-purple-700",
  delivered: "bg-green-50 text-green-700",
  cancelled: "bg-red-50 text-red-700",
};

function StatCard({ title, value, description, icon: Icon }) {
  return (
    <div className="border border-[#DED7CB] bg-white p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-[#77776F]">{title}</p>

          <h3 className="mt-3 text-2xl font-semibold text-[#292B25]">
            {value}
          </h3>

          <p className="mt-2 text-xs text-[#77776F]">
            {description}
          </p>
        </div>

        <div className="grid size-11 place-items-center bg-[#F3EDE3] text-[#66734A]">
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

function SectionHeader({ title, subtitle }) {
  return (
    <div className="mb-5">
      <h2 className="text-lg font-semibold text-[#292B25]">
        {title}
      </h2>

      {subtitle && (
        <p className="mt-1 text-sm text-[#77776F]">
          {subtitle}
        </p>
      )}
    </div>
  );
}

function SellerDashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [sales, setSales] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [orderStats, setOrderStats] = useState({});

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");

      const [
        overviewResponse,
        salesResponse,
        ordersResponse,
        topProductsResponse,
        lowStockResponse,
        orderStatsResponse,
      ] = await Promise.all([
        getSellerDashboardOverview(),
        getSellerSalesChart(),
        getSellerRecentOrders(),
        getSellerTopProducts(),
        getSellerLowStockProducts(),
        getSellerOrderStats(),
      ]);

      setDashboard(overviewResponse.dashboard);
      setSales(salesResponse.chartData || []);
      setRecentOrders(ordersResponse.orders || []);
      setTopProducts(topProductsResponse.products || []);
      setLowStockProducts(lowStockResponse.products || []);
      setOrderStats(orderStatsResponse.orderStats || {});
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your dashboard."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const pieData = Object.entries(orderStats)
    .filter(([, value]) => value > 0)
    .map(([name, value]) => ({
      name,
      value,
    }));

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle
          size={34}
          className="animate-spin text-[#66734A]"
        />
      </div>
    );
  }

  if (error || !dashboard) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <p className="text-sm text-red-600">
          {error || "Dashboard data unavailable."}
        </p>

        <button
          type="button"
          onClick={fetchDashboard}
          className="mt-5 flex items-center gap-2 bg-[#66734A] px-5 py-3 text-sm text-white"
        >
          <RefreshCw size={16} />
          Retry
        </button>
      </div>
    );
  }

  const storeName = dashboard.store?.name || "Your Store";

  return (
    <main className="min-h-screen bg-[#FAF9F6] p-5 sm:p-8">

      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#66734A]">
            Seller Workspace
          </p>

          <h1 className="mt-2 text-3xl font-semibold text-[#292B25]">
            Dashboard
          </h1>

          <p className="mt-2 text-sm text-[#77776F]">
            Welcome back to {storeName}.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchDashboard}
          className="flex items-center gap-2 border border-[#DED7CB] bg-white px-4 py-3 text-sm text-[#292B25] hover:bg-[#F3EDE3]"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Paid Revenue"
          value={formatCurrency(dashboard.paidRevenue)}
          description="Revenue from paid orders"
          icon={IndianRupee}
        />

        <StatCard
          title="Total Orders"
          value={dashboard.totalOrders}
          description="All seller orders"
          icon={ShoppingBag}
        />

        <StatCard
          title="Total Products"
          value={dashboard.totalProducts}
          description={`${dashboard.activeProducts} active products`}
          icon={Package}
        />

        <StatCard
          title="Pending Orders"
          value={dashboard.pendingOrders}
          description="Orders awaiting processing"
          icon={Clock}
        />
      </section>

      {/* Sales Chart and Order Statistics */}
      <section className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-3">

        {/* Sales Chart */}
        <div className="border border-[#DED7CB] bg-white p-5 xl:col-span-2">
          <SectionHeader
            title="Sales Overview"
            subtitle="Revenue over the last seven days"
          />

          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sales}>
                <defs>
                  <linearGradient
                    id="salesGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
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
                  stroke="#EEE9E0"
                />

                <XAxis
                  dataKey="date"
                  tickFormatter={(date) =>
                    new Date(`${date}T00:00:00Z`).toLocaleDateString(
                      "en-IN",
                      { day: "numeric", month: "short", timeZone: "UTC" }
                    )
                  }
                  tick={{ fontSize: 12, fill: "#77776F" }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  tickFormatter={(value) => `₹${value}`}
                  tick={{ fontSize: 12, fill: "#77776F" }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  formatter={(value) => [
                    formatCurrency(value),
                    "Revenue",
                  ]}
                  labelFormatter={(date) => formatDate(`${date}T00:00:00Z`)}
                />

                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#66734A"
                  strokeWidth={2.5}
                  fill="url(#salesGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Order Statistics */}
        <div className="border border-[#DED7CB] bg-white p-5">
          <SectionHeader
            title="Order Status"
            subtitle="Distribution of seller orders"
          />

          {pieData.length === 0 ? (
            <div className="flex h-[250px] items-center justify-center text-sm text-[#77776F]">
              No order statistics available.
            </div>
          ) : (
            <>
              <div className="h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={3}
                    >
                      {pieData.map((item, index) => (
                        <Cell
                          key={item.name}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>

                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-3">
                {pieData.map((item, index) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between text-sm"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="size-2.5 rounded-full"
                        style={{
                          backgroundColor:
                            COLORS[index % COLORS.length],
                        }}
                      />

                      <span className="capitalize text-[#77776F]">
                        {item.name}
                      </span>
                    </div>

                    <span className="font-medium text-[#292B25]">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* Recent Orders */}
      <section className="mt-8 border border-[#DED7CB] bg-white p-5">
        <SectionHeader
          title="Recent Orders"
          subtitle="Your latest five seller orders"
        />

        {recentOrders.length === 0 ? (
          <p className="py-10 text-center text-sm text-[#77776F]">
            No orders received yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#DED7CB] text-xs uppercase tracking-wide text-[#77776F]">
                  <th className="px-4 py-4">Order</th>
                  <th className="px-4 py-4">Date</th>
                  <th className="px-4 py-4">Amount</th>
                  <th className="px-4 py-4">Payment</th>
                  <th className="px-4 py-4">Status</th>
                </tr>
              </thead>

              <tbody>
                {recentOrders.map((order) => (
                  <tr
                    key={`${order._id}-${order.sellerOrder?._id || ""}`}
                    className="border-b border-[#EEE9E0] last:border-0"
                  >
                    <td className="px-4 py-4 font-medium text-[#292B25]">
                      {order.orderNumber || order._id}
                    </td>

                    <td className="px-4 py-4 text-[#77776F]">
                      {formatDate(order.createdAt)}
                    </td>

                    <td className="px-4 py-4 font-medium text-[#292B25]">
                      {formatCurrency(order.sellerOrder?.subtotal)}
                    </td>

                    <td className="px-4 py-4 capitalize text-[#77776F]">
                      {order.paymentStatus || "pending"}
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${
                          statusStyles[
                            order.sellerOrder?.status
                          ] || "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {order.sellerOrder?.status || "Unknown"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Top Products and Low Stock */}
      <section className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-2">

        {/* Top Products */}
        <div className="border border-[#DED7CB] bg-white p-5">
          <SectionHeader
            title="Top Selling Products"
            subtitle="Based on paid order quantities"
          />

          {topProducts.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#77776F]">
              No sales data available yet.
            </p>
          ) : (
            <div className="space-y-4">
              {topProducts.map((product) => (
                <div
                  key={product._id}
                  className="flex items-center gap-4 border-b border-[#EEE9E0] pb-4 last:border-0"
                >
                  <div className="size-14 shrink-0 overflow-hidden bg-[#F3EDE3]">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="grid h-full place-items-center">
                        <Package size={22} className="text-[#66734A]" />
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

                  <p className="text-sm font-semibold text-[#292B25]">
                    {formatCurrency(product.revenue)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Low Stock */}
        <div className="border border-[#DED7CB] bg-white p-5">
          <SectionHeader
            title="Low Stock Alerts"
            subtitle="Products with five or fewer units"
          />

          {lowStockProducts.length === 0 ? (
            <div className="flex items-center gap-3 py-8 text-sm text-[#54805B]">
              <Boxes size={22} />
              No low-stock products.
            </div>
          ) : (
            <div className="space-y-4">
              {lowStockProducts.map((product) => (
                <div
                  key={product._id}
                  className="flex items-center justify-between gap-4 border-b border-[#EEE9E0] pb-4 last:border-0"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="grid size-10 shrink-0 place-items-center bg-amber-50 text-amber-600">
                      <AlertTriangle size={19} />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#292B25]">
                        {product.name}
                      </p>

                      <p className="mt-1 text-xs capitalize text-[#77776F]">
                        {product.status}
                      </p>
                    </div>
                  </div>

                  <span className="shrink-0 text-sm font-semibold text-red-600">
                    {product.stock} left
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

    </main>
  );
}

export default SellerDashboardPage;
