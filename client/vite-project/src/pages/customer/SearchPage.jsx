
import { useCallback, useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import {
  Search,
  SlidersHorizontal,
  X,
  LoaderCircle,
  ChevronLeft,
  ChevronRight,
  PackageSearch,
} from "lucide-react";

import {
  searchProducts,
  getSearchFilters,
} from "../../features/products/searchApi";

const initialFilters = {
  category: "",
  brand: "",
  minPrice: "",
  maxPrice: "",
  sort: "newest",
};

function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const query = searchParams.get("q") || "";

  const [products, setProducts] = useState([]);
  const [filters, setFilters] = useState(initialFilters);
  const [filterOptions, setFilterOptions] = useState({
    brands: [],
    categories: [],
    priceRange: { minPrice: 0, maxPrice: 0 },
  });

  const [page, setPage] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [filtersLoading, setFiltersLoading] = useState(true);
  const [error, setError] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const loadFilters = async () => {
      try {
        const data = await getSearchFilters();

        if (!cancelled) {
          setFilterOptions(
            data.filters || {
              brands: [],
              categories: [],
              priceRange: { minPrice: 0, maxPrice: 0 },
            }
          );
        }
      } catch {
        if (!cancelled) {
          setFilterOptions({
            brands: [],
            categories: [],
            priceRange: { minPrice: 0, maxPrice: 0 },
          });
        }
      } finally {
        if (!cancelled) setFiltersLoading(false);
      }
    };

    loadFilters();

    return () => {
      cancelled = true;
    };
  }, []);

  const loadProducts = useCallback(async () => {
    if (!query.trim()) {
      setProducts([]);
      setTotalProducts(0);
      setTotalPages(1);
      setIsLoading(false);
      setError("");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const params = {
        q: query,
        page,
        limit: 12,
        sort: filters.sort,
      };

      if (filters.category) params.category = filters.category;
      if (filters.brand) params.brand = filters.brand;
      if (filters.minPrice !== "") params.minPrice = filters.minPrice;
      if (filters.maxPrice !== "") params.maxPrice = filters.maxPrice;

      const data = await searchProducts(params);

      setProducts(data.products || []);
      setTotalProducts(data.totalProducts || 0);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      setProducts([]);
      setTotalProducts(0);
      setTotalPages(1);
      setError(
        err.response?.data?.message || "Unable to load search results."
      );
    } finally {
      setIsLoading(false);
    }
  }, [query, page, filters]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const updateFilter = (key, value) => {
    setFilters((current) => ({
      ...current,
      [key]: value,
    }));
    setPage(1);
  };

  const resetFilters = () => {
    setFilters(initialFilters);
    setPage(1);
  };

  const goToPage = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages) return;
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const priceRange = filterOptions.priceRange || {
    minPrice: 0,
    maxPrice: 0,
  };

  return (
    <main className="mx-auto min-h-screen max-w-[1440px] px-5 py-10 sm:px-8 lg:px-10">
      {/* Header */}
      <div className="mb-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#66734A]">
          Discover NØRTH
        </p>

        <h1 className="text-2xl font-semibold text-[#292B25] sm:text-3xl">
          Search Results
        </h1>

        <p className="mt-2 text-sm text-[#77776F]">
          {query
            ? `Showing results for "${query}"`
            : "Search our product collection."}
        </p>
      </div>

      {!query.trim() ? (
        <div className="flex min-h-72 flex-col items-center justify-center border border-dashed border-[#DED7CB] bg-white px-5 text-center">
          <Search size={32} className="mb-4 text-[#66734A]" />
          <h2 className="text-lg font-semibold text-[#292B25]">
            What are you looking for?
          </h2>
          <p className="mt-2 text-sm text-[#77776F]">
            Enter a product name in the search bar to get started.
          </p>
        </div>
      ) : (
        <>
          {/* Results toolbar */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#DED7CB] pb-4">
            <p className="text-sm text-[#77776F]">
              {isLoading
                ? "Searching products..."
                : `${totalProducts} products found`}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setShowFilters((current) => !current)}
                className="flex items-center gap-2 border border-[#DED7CB] px-4 py-2 text-sm text-[#292B25] hover:bg-[#F3EDE3] lg:hidden"
              >
                <SlidersHorizontal size={16} />
                Filters
              </button>

              <label className="flex items-center gap-2 text-xs text-[#77776F]">
                Sort by
                <select
                  value={filters.sort}
                  onChange={(event) =>
                    updateFilter("sort", event.target.value)
                  }
                  className="border border-[#DED7CB] bg-white px-3 py-2 text-sm text-[#292B25] outline-none focus:border-[#66734A]"
                >
                  <option value="newest">Newest</option>
                  <option value="oldest">Oldest</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[240px_1fr]">
            {/* Filters */}
            <aside
              className={`${
                showFilters ? "block" : "hidden"
              } space-y-6 lg:block`}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[#292B25]">
                  Filters
                </h2>

                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs text-[#66734A] hover:underline"
                >
                  Reset all
                </button>
              </div>

              {/* Category */}
              <div className="border-t border-[#DED7CB] pt-5">
                <h3 className="mb-3 text-sm font-medium text-[#292B25]">
                  Category
                </h3>

                <select
                  value={filters.category}
                  disabled={filtersLoading}
                  onChange={(event) =>
                    updateFilter("category", event.target.value)
                  }
                  className="w-full border border-[#DED7CB] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#66734A]"
                >
                  <option value="">All Categories</option>
                  {filterOptions.categories.map((category) => (
                    <option key={category._id} value={category._id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Brand */}
              <div className="border-t border-[#DED7CB] pt-5">
                <h3 className="mb-3 text-sm font-medium text-[#292B25]">
                  Brand
                </h3>

                <select
                  value={filters.brand}
                  disabled={filtersLoading}
                  onChange={(event) =>
                    updateFilter("brand", event.target.value)
                  }
                  className="w-full border border-[#DED7CB] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#66734A]"
                >
                  <option value="">All Brands</option>
                  {filterOptions.brands.map((brand) => (
                    <option key={brand} value={brand}>
                      {brand}
                    </option>
                  ))}
                </select>
              </div>

              {/* Price */}
              <div className="border-t border-[#DED7CB] pt-5">
                <h3 className="mb-3 text-sm font-medium text-[#292B25]">
                  Price Range
                </h3>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min="0"
                    placeholder={`Min ₹${priceRange.minPrice}`}
                    value={filters.minPrice}
                    onChange={(event) =>
                      updateFilter("minPrice", event.target.value)
                    }
                    className="min-w-0 border border-[#DED7CB] px-2 py-2.5 text-sm outline-none focus:border-[#66734A]"
                  />

                  <input
                    type="number"
                    min="0"
                    placeholder={`Max ₹${priceRange.maxPrice}`}
                    value={filters.maxPrice}
                    onChange={(event) =>
                      updateFilter("maxPrice", event.target.value)
                    }
                    className="min-w-0 border border-[#DED7CB] px-2 py-2.5 text-sm outline-none focus:border-[#66734A]"
                  />
                </div>
              </div>
            </aside>

            {/* Results */}
            <section>
              {isLoading ? (
                <div className="flex min-h-72 items-center justify-center">
                  <LoaderCircle
                    size={30}
                    className="animate-spin text-[#66734A]"
                  />
                </div>
              ) : error ? (
                <div className="border border-red-200 bg-red-50 p-5 text-sm text-[#C44D4D]">
                  {error}
                  <button
                    type="button"
                    onClick={loadProducts}
                    className="ml-3 font-semibold underline"
                  >
                    Retry
                  </button>
                </div>
              ) : products.length === 0 ? (
                <div className="flex min-h-72 flex-col items-center justify-center border border-dashed border-[#DED7CB] bg-white px-5 text-center">
                  <PackageSearch
                    size={34}
                    className="mb-4 text-[#66734A]"
                  />
                  <h2 className="text-lg font-semibold text-[#292B25]">
                    No products found
                  </h2>
                  <p className="mt-2 text-sm text-[#77776F]">
                    Try another search term or adjust your filters.
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-4 text-sm font-medium text-[#66734A] underline"
                  >
                    Clear filters
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                    {products.map((product) => (
                      <Link
                        key={product._id}
                        to={`/products/${product._id}`}
                        className="group min-w-0"
                      >
                        <div className="aspect-[4/5] overflow-hidden bg-[#F3EDE3]">
                          <img
                            src={
                              product.images?.[0]?.url ||
                              "/placeholder.png"
                            }
                            alt={product.images?.[0]?.alt || product.name}
                            loading="lazy"
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                        </div>

                        <div className="pt-3">
                          <p className="truncate text-xs text-[#77776F]">
                            {product.brand || product.category?.name || "NØRTH"}
                          </p>

                          <h3 className="mt-1 line-clamp-2 text-sm font-medium text-[#292B25] group-hover:text-[#66734A]">
                            {product.name}
                          </h3>

                          <p className="mt-2 text-sm font-semibold text-[#292B25]">
                            ₹{Number(product.price).toLocaleString("en-IN")}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="mt-10 flex items-center justify-center gap-4">
                      <button
                        type="button"
                        onClick={() => goToPage(page - 1)}
                        disabled={page === 1}
                        aria-label="Previous page"
                        className="border border-[#DED7CB] p-2 text-[#292B25] hover:bg-[#F3EDE3] disabled:opacity-40"
                      >
                        <ChevronLeft size={18} />
                      </button>

                      <span className="text-sm text-[#77776F]">
                        Page {page} of {totalPages}
                      </span>

                      <button
                        type="button"
                        onClick={() => goToPage(page + 1)}
                        disabled={page === totalPages}
                        aria-label="Next page"
                        className="border border-[#DED7CB] p-2 text-[#292B25] hover:bg-[#F3EDE3] disabled:opacity-40"
                      >
                        <ChevronRight size={18} />
                      </button>
                    </div>
                  )}
                </>
              )}
            </section>
          </div>
        </>
      )}
    </main>
  );
}

export default SearchPage;
