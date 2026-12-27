
import { useCallback, useEffect, useState } from "react";
import {
  Search,
  Package,
  Boxes,
  AlertTriangle,
  CircleOff,
  RefreshCw,
  Eye,
  Plus,
  Minus,
  X,
  ChevronLeft,
  ChevronRight,
  Filter,
  Warehouse
} from "lucide-react";

import {
  getAdminInventory,
  getAdminInventoryStats,
  getAdminInventoryDetails,
  adjustAdminProductStock
} from "../../features/admin/adminInventoryApi";

const initialStats = {
  totalProducts: 0,
  totalStockUnits: 0,
  activeProducts: 0,
  draftProducts: 0,
  archivedProducts: 0,
  outOfStockProducts: 0,
  lowStockProducts: 0,
  inStockProducts: 0
};

const formatNumber = (value) =>
  new Intl.NumberFormat("en-IN").format(value || 0);

function StatCard({ title, value, description, icon: Icon }) {
  return (
    <div className="rounded-2xl border border-[#DED7CB] bg-white p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-[#77776F]">{title}</p>
          <h3 className="mt-2 text-2xl font-semibold text-[#292B25]">
            {formatNumber(value)}
          </h3>
          <p className="mt-1 text-xs text-[#77776F]">{description}</p>
        </div>

        <div className="rounded-xl bg-[#F3EDE3] p-3 text-[#66734A]">
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

function StockBadge({ stock, threshold = 5, status }) {
  if (status === "archived") {
    return (
      <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
        Archived
      </span>
    );
  }

  if (stock === 0) {
    return (
      <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-700">
        Out of stock
      </span>
    );
  }

  if (stock <= threshold) {
    return (
      <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
        Low stock
      </span>
    );
  }

  return (
    <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
      In stock
    </span>
  );
}

function StatusBadge({ status }) {
  const styles = {
    active: "bg-green-50 text-green-700",
    draft: "bg-amber-50 text-amber-700",
    archived: "bg-gray-100 text-gray-600"
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-medium ${
        styles[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      {status?.charAt(0).toUpperCase() + status?.slice(1)}
    </span>
  );
}

function Modal({ title, onClose, children, size = "max-w-xl" }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div
        className={`max-h-[90vh] w-full ${size} overflow-y-auto rounded-2xl bg-white shadow-xl`}
      >
        <div className="sticky top-0 flex items-center justify-between border-b border-[#DED7CB] bg-white px-6 py-4">
          <h2 className="text-lg font-semibold text-[#292B25]">{title}</h2>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-[#77776F] hover:bg-[#F3EDE3]"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

function ProductDetailsModal({ product, onClose, onAdjust }) {
  if (!product) return null;

  const image = product.images?.[0]?.url;

  return (
    <Modal title="Inventory details" onClose={onClose}>
      <div className="flex gap-4">
        {image ? (
          <img
            src={image}
            alt={product.name}
            className="h-24 w-24 rounded-xl border border-[#DED7CB] object-cover"
          />
        ) : (
          <div className="flex h-24 w-24 items-center justify-center rounded-xl bg-[#F3EDE3] text-[#77776F]">
            <Package size={30} />
          </div>
        )}

        <div className="min-w-0">
          <h3 className="font-semibold text-[#292B25]">{product.name}</h3>
          <p className="mt-1 text-sm text-[#77776F]">
            {product.brand || "No brand"}
          </p>
          <div className="mt-2">
            <StatusBadge status={product.status} />
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4">
        <Detail label="Current stock" value={formatNumber(product.stock)} />
        <Detail
          label="Price"
          value={`₹${formatNumber(product.price)}`}
        />
        <Detail
          label="Category"
          value={product.category?.name || "—"}
        />
        <Detail
          label="Seller"
          value={product.seller?.name || "—"}
        />
        <Detail
          label="Seller email"
          value={product.seller?.email || "—"}
        />
        <Detail
          label="Store"
          value={product.store?.name || "—"}
        />
        <Detail
          label="Created"
          value={
            product.createdAt
              ? new Date(product.createdAt).toLocaleDateString()
              : "—"
          }
        />
        <Detail
          label="Last updated"
          value={
            product.updatedAt
              ? new Date(product.updatedAt).toLocaleDateString()
              : "—"
          }
        />
      </div>

      <button
        onClick={() => onAdjust(product)}
        disabled={product.status === "archived"}
        className="mt-6 w-full rounded-xl bg-[#66734A] px-4 py-3 text-sm font-medium text-white hover:bg-[#56623D] disabled:cursor-not-allowed disabled:opacity-50"
      >
        Adjust stock
      </button>
    </Modal>
  );
}

function Detail({ label, value }) {
  return (
    <div className="min-w-0 rounded-xl bg-[#F8F6F2] p-3">
      <p className="text-xs text-[#77776F]">{label}</p>
      <p className="mt-1 break-words text-sm font-medium text-[#292B25]">
        {value}
      </p>
    </div>
  );
}

function StockAdjustmentModal({
  product,
  onClose,
  onSubmit,
  loading
}) {
  const [action, setAction] = useState("increase");
  const [quantity, setQuantity] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();

    const parsedQuantity = Number(quantity);

    if (!Number.isInteger(parsedQuantity) || parsedQuantity <= 0) {
      setError("Enter a positive whole number.");
      return;
    }

    if (action === "decrease" && parsedQuantity > product.stock) {
      setError("Quantity cannot exceed the current stock.");
      return;
    }

    setError("");
    onSubmit(action, parsedQuantity);
  };

  return (
    <Modal title="Adjust product stock" onClose={onClose}>
      <div className="rounded-xl bg-[#F3EDE3] p-4">
        <p className="font-medium text-[#292B25]">{product.name}</p>
        <p className="mt-1 text-sm text-[#77776F]">
          Current stock:{" "}
          <strong className="text-[#292B25]">
            {formatNumber(product.stock)} units
          </strong>
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-5">
        <div>
          <label className="mb-2 block text-sm font-medium text-[#292B25]">
            Adjustment type
          </label>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setAction("increase");
                setError("");
              }}
              className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium ${
                action === "increase"
                  ? "border-[#66734A] bg-[#F3EDE3] text-[#66734A]"
                  : "border-[#DED7CB] text-[#77776F]"
              }`}
            >
              <Plus size={17} />
              Increase
            </button>

            <button
              type="button"
              onClick={() => {
                setAction("decrease");
                setError("");
              }}
              className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium ${
                action === "decrease"
                  ? "border-red-500 bg-red-50 text-red-700"
                  : "border-[#DED7CB] text-[#77776F]"
              }`}
            >
              <Minus size={17} />
              Decrease
            </button>
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-[#292B25]">
            Quantity
          </label>

          <input
            type="number"
            min="1"
            step="1"
            value={quantity}
            onChange={(event) => {
              setQuantity(event.target.value);
              setError("");
            }}
            placeholder="Enter quantity"
            className="w-full rounded-xl border border-[#DED7CB] px-4 py-3 outline-none focus:border-[#66734A]"
          />
        </div>

        {quantity && Number.isInteger(Number(quantity)) && Number(quantity) > 0 && (
          <div className="rounded-xl border border-[#DED7CB] p-4">
            <p className="text-xs text-[#77776F]">Stock after adjustment</p>
            <p className="mt-1 text-xl font-semibold text-[#292B25]">
              {formatNumber(
                product.stock +
                  (action === "increase" ? Number(quantity) : -Number(quantity))
              )}{" "}
              units
            </p>
          </div>
        )}

        {error && (
          <p className="text-sm text-red-600">{error}</p>
        )}

        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-[#DED7CB] px-4 py-3 text-sm font-medium text-[#292B25]"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            className="flex-1 rounded-xl bg-[#66734A] px-4 py-3 text-sm font-medium text-white hover:bg-[#56623D] disabled:opacity-60"
          >
            {loading ? "Updating..." : "Confirm adjustment"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function AdminInventoryPage() {
  const [products, setProducts] = useState([]);
  const [stats, setStats] = useState(initialStats);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    limit: 10
  });

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [stockLevel, setStockLevel] = useState("all");
  const [sellerId, setSellerId] = useState("");
  const [storeId, setStoreId] = useState("");
  const [threshold, setThreshold] = useState(5);
  const [page, setPage] = useState(1);

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [adjustingProduct, setAdjustingProduct] = useState(null);

  const [loading, setLoading] = useState(true);
  const [adjusting, setAdjusting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadStats = useCallback(async () => {
    const response = await getAdminInventoryStats(threshold);
    setStats(response.stats || initialStats);
  }, [threshold]);

  const loadInventory = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = {
        page,
        limit: 10,
        threshold,
        search: search.trim(),
        status,
        stockLevel,
        sellerId: sellerId.trim(),
        storeId: storeId.trim()
      };

      const response = await getAdminInventory(params);

      setProducts(response.products || []);
      setPagination(
        response.pagination || {
          currentPage: 1,
          totalPages: 1,
          limit: 10
        }
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load inventory."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, status, stockLevel, sellerId, storeId, threshold]);

  useEffect(() => {
    loadStats().catch((err) => {
      setError(
        err.response?.data?.message ||
          "Failed to load inventory statistics."
      );
    });
  }, [loadStats]);

  useEffect(() => {
    loadInventory();
  }, [loadInventory]);

  const handleFilterChange = (setter) => (event) => {
    setter(event.target.value);
    setPage(1);
  };

  const openDetails = async (product) => {
    try {
      const response = await getAdminInventoryDetails(product._id);
      setSelectedProduct(response.product);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load product details."
      );
    }
  };

  const handleStockAdjustment = async (action, quantity) => {
    if (!adjustingProduct) return;

    setAdjusting(true);
    setNotice("");
    setError("");

    try {
      await adjustAdminProductStock(
        adjustingProduct._id,
        action,
        quantity
      );

      setAdjustingProduct(null);
      setSelectedProduct(null);
      setNotice("Product stock updated successfully.");

      await Promise.all([loadInventory(), loadStats()]);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to adjust product stock."
      );
    } finally {
      setAdjusting(false);
    }
  };

  const openAdjustment = (product) => {
    setSelectedProduct(null);
    setAdjustingProduct(product);
  };

  const changePage = (nextPage) => {
    if (
      nextPage >= 1 &&
      nextPage <= (pagination.totalPages || 1)
    ) {
      setPage(nextPage);
    }
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold text-[#292B25]">
            Inventory Management
          </h1>
          <p className="mt-1 text-sm text-[#77776F]">
            Monitor product stock across all sellers and stores.
          </p>
        </div>

        <button
          onClick={() => {
            loadInventory();
            loadStats();
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DED7CB] bg-white px-4 py-3 text-sm font-medium text-[#292B25] hover:bg-[#F3EDE3]"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Notifications */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {notice && (
        <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {notice}
        </div>
      )}

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total products"
          value={stats.totalProducts}
          description="Products across the platform"
          icon={Package}
        />

        <StatCard
          title="Total stock units"
          value={stats.totalStockUnits}
          description="Combined inventory quantity"
          icon={Boxes}
        />

        <StatCard
          title="Low stock"
          value={stats.lowStockProducts}
          description={`Between 1 and ${threshold} units`}
          icon={AlertTriangle}
        />

        <StatCard
          title="Out of stock"
          value={stats.outOfStockProducts}
          description="Non-archived products with zero stock"
          icon={CircleOff}
        />
      </div>

      {/* Secondary stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#DED7CB] bg-white p-4">
          <p className="text-sm text-[#77776F]">In stock</p>
          <p className="mt-2 text-xl font-semibold text-green-700">
            {formatNumber(stats.inStockProducts)}
          </p>
        </div>

        <div className="rounded-xl border border-[#DED7CB] bg-white p-4">
          <p className="text-sm text-[#77776F]">Draft products</p>
          <p className="mt-2 text-xl font-semibold text-amber-700">
            {formatNumber(stats.draftProducts)}
          </p>
        </div>

        <div className="rounded-xl border border-[#DED7CB] bg-white p-4">
          <p className="text-sm text-[#77776F]">Archived products</p>
          <p className="mt-2 text-xl font-semibold text-gray-600">
            {formatNumber(stats.archivedProducts)}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-[#DED7CB] bg-white p-5">
        <div className="mb-4 flex items-center gap-2">
          <Filter size={18} className="text-[#66734A]" />
          <h2 className="font-semibold text-[#292B25]">Inventory filters</h2>
        </div>

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#77776F]"
            />
            <input
              value={search}
              onChange={handleFilterChange(setSearch)}
              placeholder="Search name or brand"
              className="w-full rounded-xl border border-[#DED7CB] py-3 pl-10 pr-3 text-sm outline-none focus:border-[#66734A]"
            />
          </div>

          <select
            value={status}
            onChange={handleFilterChange(setStatus)}
            className="rounded-xl border border-[#DED7CB] px-3 py-3 text-sm outline-none focus:border-[#66734A]"
          >
            <option value="all">All product statuses</option>
            <option value="active">Active</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>

          <select
            value={stockLevel}
            onChange={handleFilterChange(setStockLevel)}
            className="rounded-xl border border-[#DED7CB] px-3 py-3 text-sm outline-none focus:border-[#66734A]"
          >
            <option value="all">All stock levels</option>
            <option value="in-stock">In stock</option>
            <option value="low-stock">Low stock</option>
            <option value="out-of-stock">Out of stock</option>
          </select>

          <input
            type="number"
            min="0"
            value={threshold}
            onChange={(event) => {
              const value = event.target.value;
              setThreshold(value === "" ? "" : Number(value));
              setPage(1);
            }}
            onBlur={() => {
              if (threshold === "" || threshold < 0) {
                setThreshold(5);
              }
            }}
            placeholder="Low stock threshold"
            className="rounded-xl border border-[#DED7CB] px-3 py-3 text-sm outline-none focus:border-[#66734A]"
          />

          <input
            value={sellerId}
            onChange={handleFilterChange(setSellerId)}
            placeholder="Filter by seller ID"
            className="rounded-xl border border-[#DED7CB] px-3 py-3 text-sm outline-none focus:border-[#66734A]"
          />

          <input
            value={storeId}
            onChange={handleFilterChange(setStoreId)}
            placeholder="Filter by store ID"
            className="rounded-xl border border-[#DED7CB] px-3 py-3 text-sm outline-none focus:border-[#66734A]"
          />

          <button
            onClick={() => {
              setSearch("");
              setStatus("all");
              setStockLevel("all");
              setSellerId("");
              setStoreId("");
              setThreshold(5);
              setPage(1);
            }}
            className="rounded-xl border border-[#DED7CB] px-4 py-3 text-sm font-medium text-[#77776F] hover:bg-[#F3EDE3]"
          >
            Clear filters
          </button>
        </div>
      </div>

      {/* Inventory table */}
      <div className="overflow-hidden rounded-2xl border border-[#DED7CB] bg-white">
        <div className="flex items-center justify-between border-b border-[#DED7CB] px-5 py-4">
          <div>
            <h2 className="font-semibold text-[#292B25]">
              All inventory
            </h2>
            <p className="mt-1 text-xs text-[#77776F]">
              {formatNumber(pagination.totalProducts ?? 0)} products found
            </p>
          </div>

          <Warehouse size={21} className="text-[#66734A]" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left">
            <thead className="bg-[#F8F6F2] text-xs uppercase text-[#77776F]">
              <tr>
                <th className="px-5 py-4 font-medium">Product</th>
                <th className="px-5 py-4 font-medium">Seller / Store</th>
                <th className="px-5 py-4 font-medium">Price</th>
                <th className="px-5 py-4 font-medium">Stock</th>
                <th className="px-5 py-4 font-medium">Stock level</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 text-right font-medium">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#DED7CB]">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-5 py-14 text-center text-sm text-[#77776F]">
                    Loading inventory...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-5 py-14 text-center">
                    <Package className="mx-auto text-[#B5AD9F]" size={30} />
                    <p className="mt-3 text-sm font-medium text-[#292B25]">
                      No inventory found
                    </p>
                    <p className="mt-1 text-xs text-[#77776F]">
                      Try changing your search or filters.
                    </p>
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product._id} className="hover:bg-[#FCFBF9]">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {product.images?.[0]?.url ? (
                          <img
                            src={product.images[0].url}
                            alt={product.name}
                            className="h-12 w-12 rounded-lg border border-[#DED7CB] object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#F3EDE3] text-[#77776F]">
                            <Package size={20} />
                          </div>
                        )}

                        <div>
                          <p className="max-w-[220px] truncate text-sm font-medium text-[#292B25]">
                            {product.name}
                          </p>
                          <p className="mt-1 text-xs text-[#77776F]">
                            {product.category?.name || "Uncategorized"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm text-[#292B25]">
                        {product.seller?.name || "—"}
                      </p>
                      <p className="mt-1 text-xs text-[#77776F]">
                        {product.store?.name || "No store"}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-[#292B25]">
                      ₹{formatNumber(product.price)}
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-[#292B25]">
                      {formatNumber(product.stock)}
                    </td>

                    <td className="px-5 py-4">
                      <StockBadge
                        stock={product.stock}
                        threshold={Number(threshold) || 5}
                        status={product.status}
                      />
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={product.status} />
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openDetails(product)}
                          title="View details"
                          className="rounded-lg border border-[#DED7CB] p-2 text-[#66734A] hover:bg-[#F3EDE3]"
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          onClick={() => setAdjustingProduct(product)}
                          disabled={product.status === "archived"}
                          title="Adjust stock"
                          className="rounded-lg border border-[#DED7CB] p-2 text-[#292B25] hover:bg-[#F3EDE3] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Boxes size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-3 border-t border-[#DED7CB] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-[#77776F]">
            Page {pagination.currentPage || 1} of {pagination.totalPages || 1}
          </p>

          <div className="flex items-center gap-2">
            <button
              onClick={() => changePage(page - 1)}
              disabled={page <= 1 || loading}
              className="rounded-lg border border-[#DED7CB] p-2 text-[#292B25] disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              onClick={() => changePage(page + 1)}
              disabled={page >= pagination.totalPages || loading}
              className="rounded-lg border border-[#DED7CB] p-2 text-[#292B25] disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Modals */}
      {selectedProduct && (
        <ProductDetailsModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAdjust={openAdjustment}
        />
      )}

      {adjustingProduct && (
        <StockAdjustmentModal
          product={adjustingProduct}
          onClose={() => setAdjustingProduct(null)}
          onSubmit={handleStockAdjustment}
          loading={adjusting}
        />
      )}
    </div>
  );
}
