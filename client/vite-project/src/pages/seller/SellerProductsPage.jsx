
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Search,
  Package,
  Pencil,
  Trash2,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  X,
} from "lucide-react";

import { getMyProducts, deleteSellerProduct } from "../../features/seller/sellerProductApi";

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);

const statusStyles = {
  draft: "bg-amber-50 text-amber-700",
  active: "bg-green-50 text-green-700",
  archived: "bg-gray-100 text-gray-600",
};

function SellerProductsPage() {
  const [products, setProducts] = useState([]);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const fetchProducts = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");

      const response = await getMyProducts({
        page,
        limit: 10,
        search,
        ...(status ? { status } : {}),
      });

      setProducts(response.products || []);
      setTotal(response.total || 0);
      setPages(Math.max(1, response.pages || 1));
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load products."
      );
    } finally {
      setIsLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const handleStatusChange = (value) => {
    setStatus(value);
    setPage(1);
  };

  const handleDelete = async (product) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(product._id);
      await deleteSellerProduct(product._id);

      if (products.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        await fetchProducts();
      }
    } catch (err) {
      window.alert(
        err.response?.data?.message || "Failed to delete product."
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl">
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#66734A]">
            Seller Workspace
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-[#292B25]">
            Products
          </h1>
          <p className="mt-2 text-sm text-[#77776F]">
            Manage your store's products and inventory.
          </p>
        </div>

        <Link
          to="/seller/products/new"
          className="flex items-center gap-2 bg-[#66734A] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#56623D]"
        >
          <Plus size={18} />
          Add Product
        </Link>
      </div>

      {/* Summary */}
      <div className="mb-6 border border-[#DED7CB] bg-white p-5">
        <div className="flex items-center gap-3">
          <div className="grid size-11 place-items-center bg-[#F3EDE3] text-[#66734A]">
            <Package size={21} />
          </div>
          <div>
            <p className="text-sm text-[#77776F]">Total Products</p>
            <p className="text-2xl font-semibold text-[#292B25]">
              {total}
            </p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <form onSubmit={handleSearch} className="flex flex-1 gap-2">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#99968D]"
            />
            <input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search products..."
              className="h-12 w-full border border-[#DED7CB] bg-white pl-10 pr-10 text-sm outline-none focus:border-[#66734A]"
            />

            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  setSearch("");
                  setPage(1);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#99968D]"
                aria-label="Clear search"
              >
                <X size={17} />
              </button>
            )}
          </div>

          <button
            type="submit"
            className="bg-[#292B25] px-5 text-sm text-white hover:bg-[#41443A]"
          >
            Search
          </button>
        </form>

        <select
          value={status}
          onChange={(event) => handleStatusChange(event.target.value)}
          className="h-12 border border-[#DED7CB] bg-white px-4 text-sm text-[#292B25] outline-none focus:border-[#66734A]"
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
          <button
            onClick={fetchProducts}
            className="flex items-center gap-2 font-medium"
          >
            <RefreshCw size={15} />
            Retry
          </button>
        </div>
      )}

      {/* Product Table */}
      <div className="overflow-hidden border border-[#DED7CB] bg-white">
        {isLoading ? (
          <div className="flex min-h-72 items-center justify-center">
            <LoaderCircle
              size={32}
              className="animate-spin text-[#66734A]"
            />
          </div>
        ) : products.length === 0 ? (
          <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
            <div className="mb-4 grid size-14 place-items-center bg-[#F3EDE3] text-[#66734A]">
              <Package size={25} />
            </div>
            <h2 className="text-lg font-semibold text-[#292B25]">
              No products found
            </h2>
            <p className="mt-2 max-w-sm text-sm text-[#77776F]">
              {search || status
                ? "Try changing your search or filters."
                : "You haven't added any products to your store yet."}
            </p>
            {!search && !status && (
              <Link
                to="/seller/products/new"
                className="mt-5 bg-[#66734A] px-5 py-3 text-sm text-white"
              >
                Add your first product
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#DED7CB] bg-[#FAF9F6] text-xs uppercase tracking-wide text-[#77776F]">
                    <th className="px-5 py-4">Product</th>
                    <th className="px-5 py-4">Category</th>
                    <th className="px-5 py-4">Price</th>
                    <th className="px-5 py-4">Stock</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {products.map((product) => {
                    const image = product.images?.[0]?.url;

                    return (
                      <tr
                        key={product._id}
                        className="border-b border-[#EEE9E0] last:border-0 hover:bg-[#FAF9F6]"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="size-14 shrink-0 overflow-hidden bg-[#F3EDE3]">
                              {image ? (
                                <img
                                  src={image}
                                  alt={product.images?.[0]?.alt || product.name}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="grid h-full place-items-center text-[#66734A]">
                                  <Package size={22} />
                                </div>
                              )}
                            </div>

                            <div className="max-w-64">
                              <p className="font-medium text-[#292B25]">
                                {product.name}
                              </p>
                              <p className="mt-1 text-xs text-[#77776F]">
                                {product.brand || "No brand"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-[#77776F]">
                          {product.category?.name || "Uncategorized"}
                        </td>

                        <td className="px-5 py-4 font-medium text-[#292B25]">
                          {formatCurrency(product.price)}
                          {product.compareAtPrice > product.price && (
                            <p className="mt-1 text-xs text-[#99968D] line-through">
                              {formatCurrency(product.compareAtPrice)}
                            </p>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={
                              product.stock <= 5
                                ? "font-semibold text-red-600"
                                : "text-[#292B25]"
                            }
                          >
                            {product.stock}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${
                              statusStyles[product.status] ||
                              "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {product.status}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-2">
                            <Link
                              to={`/seller/products/${product._id}/edit`}
                              title="Edit product"
                              aria-label={`Edit ${product.name}`}
                              className="grid size-9 place-items-center border border-[#DED7CB] text-[#66734A] hover:bg-[#F3EDE3]"
                            >
                              <Pencil size={16} />
                            </Link>

                            <button
                              type="button"
                              onClick={() => handleDelete(product)}
                              disabled={deletingId === product._id}
                              title="Delete product"
                              aria-label={`Delete ${product.name}`}
                              className="grid size-9 place-items-center border border-[#DED7CB] text-red-600 hover:bg-red-50 disabled:opacity-50"
                            >
                              {deletingId === product._id ? (
                                <LoaderCircle size={16} className="animate-spin" />
                              ) : (
                                <Trash2 size={16} />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DED7CB] px-5 py-4">
              <p className="text-xs text-[#77776F]">
                Page {page} of {pages} · {total} products
              </p>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                  className="flex items-center gap-1 border border-[#DED7CB] px-3 py-2 text-xs disabled:opacity-40"
                >
                  <ChevronLeft size={15} />
                  Previous
                </button>

                <button
                  type="button"
                  disabled={page >= pages}
                  onClick={() => setPage((current) => current + 1)}
                  className="flex items-center gap-1 border border-[#DED7CB] px-3 py-2 text-xs disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default SellerProductsPage;
