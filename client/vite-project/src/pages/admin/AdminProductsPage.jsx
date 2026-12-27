
import { useCallback, useEffect, useState } from "react";
import { Search, Eye, Trash2, Package, Boxes, Star, AlertTriangle, RefreshCw, X } from "lucide-react";

import {
  getAdminProducts,
  getAdminProductStats,
  getAdminProductDetails,
  updateAdminProductStatus,
  deleteAdminProduct,
} from "../../features/admin/adminProductApi";

const STATUS_OPTIONS = ["draft", "active", "archived"];

const statusStyles = {
  draft: "bg-amber-100 text-amber-800",
  active: "bg-green-100 text-green-800",
  archived: "bg-gray-100 text-gray-700",
};

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);

function StatCard({ title, value, icon: Icon, description }) {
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
      {description && (
        <p className="mt-1 text-xs text-[#77776F]">{description}</p>
      )}
    </div>
  );
}

function ProductDetailsModal({ product, onClose }) {
  if (!product) return null;

  const seller = product.seller;
  const store = product.store;
  const category = product.category;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white">
        <div className="sticky top-0 flex items-center justify-between border-b border-[#DED7CB] bg-white p-5">
          <h2 className="text-lg font-semibold text-[#292B25]">
            Product Details
          </h2>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-[#77776F] hover:bg-[#F3EDE3]"
            aria-label="Close details"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-6 p-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {product.images?.length ? (
              product.images.map((image, index) => (
                <img
                  key={image.publicId || image.url || index}
                  src={image.url}
                  alt={image.alt || product.name}
                  className="aspect-square w-full rounded-xl border border-[#DED7CB] object-cover"
                />
              ))
            ) : (
              <div className="col-span-full rounded-xl bg-[#F3EDE3] p-8 text-center text-sm text-[#77776F]">
                No product images
              </div>
            )}
          </div>

          <div>
            <h3 className="text-xl font-semibold text-[#292B25]">
              {product.name}
            </h3>
            <p className="mt-1 text-sm text-[#77776F]">
              {product.brand || "No brand specified"}
            </p>
            <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-[#55564F]">
              {product.description}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <Detail label="Price" value={formatCurrency(product.price)} />
            <Detail
              label="Compare at"
              value={
                product.compareAtPrice != null
                  ? formatCurrency(product.compareAtPrice)
                  : "—"
              }
            />
            <Detail label="Stock" value={product.stock} />
            <Detail label="Category" value={category?.name || "—"} />
            <Detail label="Seller" value={seller?.name || "—"} />
            <Detail label="Store" value={store?.name || "—"} />
            <Detail
              label="Featured"
              value={product.isFeatured ? "Yes" : "No"}
            />
            <Detail label="Status" value={product.status} />
            <Detail
              label="Created"
              value={
                product.createdAt
                  ? new Date(product.createdAt).toLocaleDateString("en-IN")
                  : "—"
              }
            />
          </div>

          {product.specifications &&
            Object.keys(product.specifications).length > 0 && (
              <div>
                <h4 className="mb-3 font-semibold text-[#292B25]">
                  Specifications
                </h4>
                <div className="divide-y divide-[#DED7CB] rounded-xl border border-[#DED7CB]">
                  {Object.entries(product.specifications).map(
                    ([key, value]) => (
                      <div
                        key={key}
                        className="flex justify-between gap-4 p-3 text-sm"
                      >
                        <span className="text-[#77776F]">{key}</span>
                        <span className="text-right text-[#292B25]">
                          {String(value)}
                        </span>
                      </div>
                    )
                  )}
                </div>
              </div>
            )}
        </div>
      </div>
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div className="rounded-lg bg-[#F8F6F2] p-3">
      <p className="text-xs text-[#77776F]">{label}</p>
      <p className="mt-1 break-words text-sm font-medium capitalize text-[#292B25]">
        {value ?? "—"}
      </p>
    </div>
  );
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [seller, setSeller] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getAdminProducts({
        search: search.trim(),
        category: category.trim(),
        seller: seller.trim(),
        status,
        page,
        limit: 10,
      });

      setProducts(result.products || []);
      setTotal(result.total || 0);
      setPages(Math.max(1, result.pages || 1));
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load products."
      );
    } finally {
      setLoading(false);
    }
  }, [search, category, seller, status, page]);

  const fetchStats = useCallback(async () => {
    try {
      setStatsLoading(true);
      const result = await getAdminProductStats();
      setStats(result.stats);
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Failed to load product statistics."
      );
    } finally {
      setStatsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeout = setTimeout(fetchProducts, 350);
    return () => clearTimeout(timeout);
  }, [fetchProducts]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const handleFilterChange = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  const handleViewDetails = async (productId) => {
    try {
      setDetailsLoading(true);
      const result = await getAdminProductDetails(productId);
      setSelectedProduct(result.product);
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Failed to load product details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleStatusChange = async (productId, newStatus) => {
    try {
      setUpdatingId(productId);
      setActionError("");

      await updateAdminProductStatus(productId, newStatus);
      await Promise.all([fetchProducts(), fetchStats()]);

      if (selectedProduct?._id === productId) {
        const result = await getAdminProductDetails(productId);
        setSelectedProduct(result.product);
      }
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Failed to update product status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (product) => {
    const confirmed = window.confirm(
      `Permanently delete "${product.name}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setDeletingId(product._id);
      setActionError("");

      await deleteAdminProduct(product._id);

      if (selectedProduct?._id === product._id) {
        setSelectedProduct(null);
      }

      await Promise.all([fetchProducts(), fetchStats()]);
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Failed to delete product."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const refreshAll = () => {
    fetchProducts();
    fetchStats();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[#292B25]">
            Product Management
          </h1>
          <p className="mt-1 text-sm text-[#77776F]">
            Manage products across all sellers.
          </p>
        </div>

        <button
          onClick={refreshAll}
          className="inline-flex items-center gap-2 rounded-lg border border-[#DED7CB] bg-white px-4 py-2 text-sm font-medium text-[#292B25] hover:bg-[#F3EDE3]"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {actionError && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <span>{actionError}</span>
          <button onClick={() => setActionError("")} aria-label="Dismiss">
            <X size={17} />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Products"
          value={statsLoading ? "..." : stats?.totalProducts ?? 0}
          icon={Package}
          description="Across the platform"
        />
        <StatCard
          title="Active Products"
          value={statsLoading ? "..." : stats?.byStatus?.active ?? 0}
          icon={Boxes}
          description="Currently active"
        />
        <StatCard
          title="Featured Products"
          value={statsLoading ? "..." : stats?.featuredProducts ?? 0}
          icon={Star}
          description="Marked as featured"
        />
        <StatCard
          title="Out of Stock"
          value={statsLoading ? "..." : stats?.outOfStockProducts ?? 0}
          icon={AlertTriangle}
          description="Products with zero stock"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatCard
          title="Total Inventory Units"
          value={
            statsLoading
              ? "..."
              : (stats?.totalStock ?? 0).toLocaleString("en-IN")
          }
          icon={Boxes}
          description="Combined stock quantity"
        />
        <StatCard
          title="Listed Inventory Value"
          value={
            statsLoading
              ? "..."
              : formatCurrency(stats?.inventoryValue ?? 0)
          }
          icon={Package}
          description="Current price multiplied by stock"
        />
      </div>

      <div className="rounded-xl border border-[#DED7CB] bg-white p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#77776F]"
            />
            <input
              value={search}
              onChange={(e) => handleFilterChange(setSearch)(e.target.value)}
              placeholder="Search name or brand..."
              className="w-full rounded-lg border border-[#DED7CB] py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#66734A]"
            />
          </div>

          <input
            value={category}
            onChange={(e) =>
              handleFilterChange(setCategory)(e.target.value)
            }
            placeholder="Category ID"
            className="w-full rounded-lg border border-[#DED7CB] px-3 py-2.5 text-sm outline-none focus:border-[#66734A]"
          />

          <input
            value={seller}
            onChange={(e) => handleFilterChange(setSeller)(e.target.value)}
            placeholder="Seller ID"
            className="w-full rounded-lg border border-[#DED7CB] px-3 py-2.5 text-sm outline-none focus:border-[#66734A]"
          />

          <select
            value={status}
            onChange={(e) => handleFilterChange(setStatus)(e.target.value)}
            className="w-full rounded-lg border border-[#DED7CB] bg-white px-3 py-2.5 text-sm capitalize outline-none focus:border-[#66734A]"
          >
            <option value="">All statuses</option>
            {STATUS_OPTIONS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        {(category || seller || search || status) && (
          <button
            onClick={() => {
              setSearch("");
              setCategory("");
              setSeller("");
              setStatus("");
              setPage(1);
            }}
            className="mt-3 text-sm font-medium text-[#66734A] hover:underline"
          >
            Clear filters
          </button>
        )}
      </div>

      <div className="overflow-hidden rounded-xl border border-[#DED7CB] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DED7CB] p-4">
          <h2 className="font-semibold text-[#292B25]">All Products</h2>
          <p className="text-sm text-[#77776F]">
            {total} product{total === 1 ? "" : "s"} found
          </p>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-[#77776F]">
            Loading products...
          </div>
        ) : error ? (
          <div className="p-12 text-center text-sm text-red-600">
            {error}
            <button
              onClick={fetchProducts}
              className="ml-2 font-medium underline"
            >
              Try again
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#77776F]">
            No products found.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] text-left text-sm">
                <thead className="bg-[#F8F6F2] text-xs uppercase text-[#77776F]">
                  <tr>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Seller / Store</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Stock</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#DED7CB]">
                  {products.map((product) => (
                    <tr key={product._id} className="hover:bg-[#FCFBF9]">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {product.images?.[0]?.url ? (
                            <img
                              src={product.images[0].url}
                              alt={product.images[0].alt || product.name}
                              className="h-12 w-12 rounded-lg border border-[#DED7CB] object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#F3EDE3] text-[#77776F]">
                              <Package size={20} />
                            </div>
                          )}
                          <div>
                            <p className="font-medium text-[#292B25]">
                              {product.name}
                            </p>
                            <p className="text-xs text-[#77776F]">
                              {product.brand || "No brand"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <p className="font-medium text-[#292B25]">
                          {product.seller?.name || "Unknown"}
                        </p>
                        <p className="text-xs text-[#77776F]">
                          {product.store?.name || "No store"}
                        </p>
                      </td>

                      <td className="px-4 py-3 text-[#55564F]">
                        {product.category?.name || "—"}
                      </td>

                      <td className="px-4 py-3 font-medium text-[#292B25]">
                        {formatCurrency(product.price)}
                      </td>

                      <td className="px-4 py-3 text-[#55564F]">
                        {product.stock}
                      </td>

                      <td className="px-4 py-3">
                        <select
                          value={product.status}
                          disabled={updatingId === product._id}
                          onChange={(e) =>
                            handleStatusChange(product._id, e.target.value)
                          }
                          className={`rounded-full px-3 py-1.5 text-xs font-medium capitalize outline-none disabled:opacity-50 ${statusStyles[product.status] || ""}`}
                        >
                          {STATUS_OPTIONS.map((item) => (
                            <option key={item} value={item}>
                              {item}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleViewDetails(product._id)}
                            disabled={detailsLoading}
                            title="View details"
                            className="rounded-lg border border-[#DED7CB] p-2 text-[#66734A] hover:bg-[#F3EDE3] disabled:opacity-50"
                          >
                            <Eye size={16} />
                          </button>

                          <button
                            onClick={() => handleDelete(product)}
                            disabled={deletingId === product._id}
                            title="Delete product"
                            className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DED7CB] p-4">
              <p className="text-sm text-[#77776F]">
                Page {page} of {pages}
              </p>

              <div className="flex gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                  className="rounded-lg border border-[#DED7CB] px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  disabled={page >= pages}
                  onClick={() => setPage((current) => current + 1)}
                  className="rounded-lg border border-[#DED7CB] px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {detailsLoading && !selectedProduct && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/30">
          <div className="rounded-xl bg-white px-6 py-4 text-sm text-[#292B25]">
            Loading product details...
          </div>
        </div>
      )}

      <ProductDetailsModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
}
