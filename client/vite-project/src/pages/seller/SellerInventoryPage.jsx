
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Boxes,
  Package,
  RefreshCw,
  Search,
  X,
} from "lucide-react";

import {
  getMyInventory,
  getMyLowStockProducts,
  updateProductStock,
  adjustProductStock,
} from "../../features/seller/sellerInventoryApi";

const DEFAULT_THRESHOLD = 5;

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);

const getStockLabel = (stock, threshold) => {
  if (stock === 0) return "Out of stock";
  if (stock <= threshold) return "Low stock";
  return "In stock";
};

const getStockClasses = (stock, threshold) => {
  if (stock === 0) {
    return "bg-red-50 text-red-700";
  }

  if (stock <= threshold) {
    return "bg-amber-50 text-amber-700";
  }

  return "bg-green-50 text-green-700";
};

const SellerInventoryPage = () => {
  const [products, setProducts] = useState([]);
  const [lowStockProducts, setLowStockProducts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [threshold, setThreshold] = useState(DEFAULT_THRESHOLD);

  // Per-product quantity input
  const [quantities, setQuantities] = useState({});

  // Track which product is currently being updated
  const [updatingId, setUpdatingId] = useState(null);

  const fetchInventory = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      setError("");

      const [inventoryResponse, lowStockResponse] = await Promise.all([
        getMyInventory(),
        getMyLowStockProducts(threshold),
      ]);

      setProducts(inventoryResponse.products || []);
      setLowStockProducts(lowStockResponse.products || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your inventory. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [threshold]);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  const totalProducts = products.length;

  const outOfStockCount = products.filter(
    (product) => product.stock === 0 && product.status !== "archived"
  ).length;

  const activeProducts = products.filter(
    (product) => product.status === "active"
  ).length;

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const searchTerm = search.toLowerCase().trim();

      const matchesSearch =
        product.name?.toLowerCase().includes(searchTerm) ||
        product.category?.name?.toLowerCase().includes(searchTerm);

      const matchesFilter =
        filter === "all" ||
        (filter === "low" &&
          product.stock > 0 &&
          product.stock <= threshold &&
          product.status !== "archived") ||
        (filter === "out" &&
          product.stock === 0 &&
          product.status !== "archived") ||
        (filter === "healthy" &&
          product.stock > threshold &&
          product.status !== "archived") ||
        (filter === "archived" && product.status === "archived");

      return matchesSearch && matchesFilter;
    });
  }, [products, search, filter, threshold]);

  const handleQuantityChange = (productId, value) => {
    setQuantities((previous) => ({
      ...previous,
      [productId]: value,
    }));
  };

  const getQuantity = (product) => {
    const value = quantities[product._id];

    return value === undefined || value === ""
      ? ""
      : value;
  };

  const validateQuantity = (value, allowZero = false) => {
    const quantity = Number(value);

    if (
      value === "" ||
      !Number.isInteger(quantity) ||
      quantity < (allowZero ? 0 : 1)
    ) {
      setError(
        allowZero
          ? "Enter a valid non-negative whole number."
          : "Enter a valid positive whole number."
      );
      return null;
    }

    return quantity;
  };

  const handleSetStock = async (product) => {
    const quantity = validateQuantity(getQuantity(product), true);

    if (quantity === null) return;

    try {
      setUpdatingId(product._id);
      setError("");
      setSuccessMessage("");

      await updateProductStock(product._id, quantity);

      setQuantities((previous) => ({
        ...previous,
        [product._id]: "",
      }));

      setSuccessMessage(`Stock updated for ${product.name}.`);
      await fetchInventory(false);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update product stock."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleAdjustStock = async (product, action) => {
    const quantity = validateQuantity(getQuantity(product));

    if (quantity === null) return;

    try {
      setUpdatingId(product._id);
      setError("");
      setSuccessMessage("");

      await adjustProductStock(product._id, action, quantity);

      setQuantities((previous) => ({
        ...previous,
        [product._id]: "",
      }));

      setSuccessMessage(
        `${product.name} stock ${action === "increase" ? "increased" : "decreased"}.`
      );

      await fetchInventory(false);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to adjust product stock."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleThresholdChange = (value) => {
    if (value === "") {
      setThreshold("");
      return;
    }

    const number = Number(value);

    if (Number.isInteger(number) && number >= 0) {
      setThreshold(number);
    }
  };

  const handleThresholdBlur = () => {
    if (threshold === "") {
      setThreshold(DEFAULT_THRESHOLD);
    }
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-1 text-sm text-[#77776F]">
            Seller Dashboard / Inventory
          </p>

          <h1 className="text-2xl font-semibold text-[#292B25]">
            Inventory
          </h1>

          <p className="mt-1 text-sm text-[#77776F]">
            Monitor stock levels and manage product quantities.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchInventory(false)}
          disabled={refreshing || loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#DED7CB] bg-white px-4 py-2.5 text-sm font-medium text-[#292B25] transition hover:bg-[#F3EDE3] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Feedback */}
      {error && (
        <div className="flex items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <p>{error}</p>
          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {successMessage && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          <p>{successMessage}</p>
          <button
            type="button"
            onClick={() => setSuccessMessage("")}
            aria-label="Dismiss success message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Products"
          value={totalProducts}
          icon={<Package size={20} />}
        />

        <SummaryCard
          title="Active Products"
          value={activeProducts}
          icon={<Boxes size={20} />}
        />

        <SummaryCard
          title="Low Stock"
          value={lowStockProducts.length}
          icon={<AlertTriangle size={20} />}
          warning
        />

        <SummaryCard
          title="Out of Stock"
          value={outOfStockCount}
          icon={<AlertTriangle size={20} />}
          danger
        />
      </div>

      {/* Low stock alert */}
      {lowStockProducts.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-amber-100 p-2 text-amber-700">
              <AlertTriangle size={20} />
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="font-semibold text-[#292B25]">
                Low stock alert
              </h2>

              <p className="mt-1 text-sm text-[#77776F]">
                {lowStockProducts.length} product
                {lowStockProducts.length === 1 ? "" : "s"} have stock at or
                below {threshold}. Consider replenishing them.
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                {lowStockProducts.slice(0, 5).map((product) => (
                  <span
                    key={product._id}
                    className="rounded-md border border-amber-200 bg-white px-3 py-1.5 text-xs font-medium text-[#292B25]"
                  >
                    {product.name} · {product.stock} left
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Inventory table */}
      <section className="overflow-hidden rounded-xl border border-[#DED7CB] bg-white">
        <div className="border-b border-[#DED7CB] p-5">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="font-semibold text-[#292B25]">
                Product stock
              </h2>
              <p className="mt-1 text-sm text-[#77776F]">
                Update and monitor your product quantities.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#77776F]"
                />

                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search products..."
                  className="w-full rounded-lg border border-[#DED7CB] py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#66734A] sm:w-56"
                />
              </div>

              <select
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                className="rounded-lg border border-[#DED7CB] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#66734A]"
              >
                <option value="all">All products</option>
                <option value="healthy">In stock</option>
                <option value="low">Low stock</option>
                <option value="out">Out of stock</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            <label
              htmlFor="stock-threshold"
              className="text-[#77776F]"
            >
              Low-stock threshold:
            </label>

            <input
              id="stock-threshold"
              type="number"
              min="0"
              step="1"
              value={threshold}
              onChange={(event) =>
                handleThresholdChange(event.target.value)
              }
              onBlur={handleThresholdBlur}
              className="w-20 rounded-md border border-[#DED7CB] px-2 py-1.5 text-sm outline-none focus:border-[#66734A]"
            />

            <span className="text-xs text-[#77776F]">
              Products with this quantity or less are flagged.
            </span>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#DED7CB] border-t-[#66734A]" />
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <Package
              size={35}
              className="mx-auto mb-3 text-[#A7A397]"
            />

            <h3 className="font-medium text-[#292B25]">
              No products found
            </h3>

            <p className="mt-1 text-sm text-[#77776F]">
              {products.length === 0
                ? "Your inventory will appear here when you add products."
                : "Try changing your search or filter."}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full min-w-[900px] text-left">
                <thead className="bg-[#F8F6F1] text-xs uppercase tracking-wide text-[#77776F]">
                  <tr>
                    <th className="px-5 py-4 font-medium">Product</th>
                    <th className="px-5 py-4 font-medium">Category</th>
                    <th className="px-5 py-4 font-medium">Price</th>
                    <th className="px-5 py-4 font-medium">Stock</th>
                    <th className="px-5 py-4 font-medium">Status</th>
                    <th className="px-5 py-4 font-medium">Manage stock</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#EAE5DC]">
                  {filteredProducts.map((product) => (
                    <tr
                      key={product._id}
                      className="transition hover:bg-[#FCFBF8]"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <ProductImage product={product} />

                          <div>
                            <p className="font-medium text-[#292B25]">
                              {product.name}
                            </p>
                            <p className="mt-0.5 text-xs text-[#77776F]">
                              ID: {product._id.slice(-7)}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm text-[#77776F]">
                        {product.category?.name || "Uncategorized"}
                      </td>

                      <td className="px-5 py-4 text-sm font-medium text-[#292B25]">
                        {formatCurrency(product.price)}
                      </td>

                      <td className="px-5 py-4">
                        <span className="font-semibold text-[#292B25]">
                          {product.stock}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${getStockClasses(
                            product.stock,
                            threshold
                          )}`}
                        >
                          {getStockLabel(product.stock, threshold)}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <StockControls
                          product={product}
                          quantity={getQuantity(product)}
                          onQuantityChange={handleQuantityChange}
                          onSetStock={handleSetStock}
                          onAdjustStock={handleAdjustStock}
                          updating={updatingId === product._id}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="space-y-4 p-4 lg:hidden">
              {filteredProducts.map((product) => (
                <div
                  key={product._id}
                  className="rounded-lg border border-[#EAE5DC] p-4"
                >
                  <div className="flex items-start gap-3">
                    <ProductImage product={product} />

                    <div className="min-w-0 flex-1">
                      <h3 className="font-medium text-[#292B25]">
                        {product.name}
                      </h3>

                      <p className="mt-1 text-xs text-[#77776F]">
                        {product.category?.name || "Uncategorized"}
                      </p>

                      <p className="mt-1 text-sm font-medium text-[#292B25]">
                        {formatCurrency(product.price)}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-2 py-1 text-xs font-medium ${getStockClasses(
                        product.stock,
                        threshold
                      )}`}
                    >
                      {getStockLabel(product.stock, threshold)}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#EAE5DC] pt-3">
                    <span className="text-sm text-[#77776F]">
                      Available stock
                    </span>
                    <span className="font-semibold text-[#292B25]">
                      {product.stock}
                    </span>
                  </div>

                  <div className="mt-3">
                    <StockControls
                      product={product}
                      quantity={getQuantity(product)}
                      onQuantityChange={handleQuantityChange}
                      onSetStock={handleSetStock}
                      onAdjustStock={handleAdjustStock}
                      updating={updatingId === product._id}
                    />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        <div className="border-t border-[#DED7CB] px-5 py-3 text-xs text-[#77776F]">
          Showing {filteredProducts.length} of {totalProducts} products
        </div>
      </section>
    </div>
  );
};

const SummaryCard = ({ title, value, icon, warning, danger }) => (
  <div className="rounded-xl border border-[#DED7CB] bg-white p-5">
    <div className="flex items-center justify-between">
      <p className="text-sm text-[#77776F]">{title}</p>

      <div
        className={`rounded-lg p-2 ${
          danger
            ? "bg-red-50 text-red-600"
            : warning
              ? "bg-amber-50 text-amber-600"
              : "bg-[#F3EDE3] text-[#66734A]"
        }`}
      >
        {icon}
      </div>
    </div>

    <p className="mt-3 text-2xl font-semibold text-[#292B25]">
      {value}
    </p>
  </div>
);

const ProductImage = ({ product }) => {
  const imageUrl = product.images?.[0]?.url;

  return (
    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[#F3EDE3]">
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={product.name}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-[#A7A397]">
          <Package size={20} />
        </div>
      )}
    </div>
  );
};

const StockControls = ({
  product,
  quantity,
  onQuantityChange,
  onSetStock,
  onAdjustStock,
  updating,
}) => {
  const disabled = updating || product.status === "archived";

  return (
    <div className="flex min-w-[220px] flex-wrap items-center gap-2">
      <input
        type="number"
        min="0"
        step="1"
        value={quantity}
        disabled={disabled}
        onChange={(event) =>
          onQuantityChange(product._id, event.target.value)
        }
        placeholder="Qty"
        aria-label={`Stock quantity for ${product.name}`}
        className="w-16 rounded-md border border-[#DED7CB] px-2 py-2 text-sm outline-none focus:border-[#66734A] disabled:bg-[#F3F3F1]"
      />

      <button
        type="button"
        disabled={disabled || quantity === ""}
        onClick={() => onAdjustStock(product, "increase")}
        title="Increase stock"
        className="rounded-md border border-[#DED7CB] p-2 text-green-700 hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ArrowUp size={15} />
      </button>

      <button
        type="button"
        disabled={disabled || quantity === ""}
        onClick={() => onAdjustStock(product, "decrease")}
        title="Decrease stock"
        className="rounded-md border border-[#DED7CB] p-2 text-amber-700 hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ArrowDown size={15} />
      </button>

      <button
        type="button"
        disabled={disabled || quantity === ""}
        onClick={() => onSetStock(product)}
        className="rounded-md bg-[#66734A] px-3 py-2 text-xs font-medium text-white hover:bg-[#56623D] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {updating ? "Saving..." : "Set"}
      </button>
    </div>
  );
};

export default SellerInventoryPage;
