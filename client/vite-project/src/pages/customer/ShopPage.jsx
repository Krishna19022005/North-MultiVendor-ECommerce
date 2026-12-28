
import { useEffect, useState } from "react";
import { SlidersHorizontal, Search, X } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";

import ProductGrid from "../../components/customer/ProductGrid";
import ShopFilters from "../../components/customer/ShopFilters";

import { fetchProducts } from "../../features/products/productSlice";
import { getCategories } from "../../features/categories/categoryApi";

function ShopPage() {
  const dispatch = useDispatch();

  const {
    products,
    total,
    isLoading,
    error,
  } = useSelector((state) => state.products);

  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoryError, setCategoryError] = useState("");

  const [sortBy, setSortBy] = useState("newest");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [maxPrice, setMaxPrice] = useState(5000);
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch categories from the backend.
  useEffect(() => {
    let isMounted = true;

    const loadCategories = async () => {
      try {
        setCategoriesLoading(true);
        setCategoryError("");

        const response = await getCategories();

        if (isMounted) {
          setCategories(response.categories || []);
        }
      } catch (err) {
        if (isMounted) {
          setCategoryError(
            err.response?.data?.message ||
              "Unable to load categories."
          );
        }
      } finally {
        if (isMounted) {
          setCategoriesLoading(false);
        }
      }
    };

    loadCategories();

    return () => {
      isMounted = false;
    };
  }, []);

  // Fetch products using real backend filters.
  useEffect(() => {
    const params = {
      maxPrice,
      sort: sortBy,
    };

    if (selectedCategory) {
      params.category = selectedCategory;
    }

    if (searchQuery.trim()) {
      params.search = searchQuery.trim();
    }

    dispatch(fetchProducts(params));
  }, [
    dispatch,
    selectedCategory,
    maxPrice,
    searchQuery,
    sortBy,
  ]);

  const resetFilters = () => {
    setSelectedCategory("");
    setMaxPrice(5000);
    setSearchQuery("");
    setSortBy("newest");
  };

  return (
    <main className="min-h-screen bg-[#F3EDE3] px-6 py-12 sm:px-10 lg:px-16">
      <div className="mx-auto max-w-[1440px]">

        {/* Page Header */}
        <div className="mb-10">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-[#66734A]">
            Discover Our Collection
          </p>

          <h1 className="text-4xl font-semibold text-[#292B25] sm:text-5xl">
            Shop All Products
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-7 text-[#77776F]">
            Explore thoughtfully selected products across categories,
            from everyday essentials to unique finds.
          </p>
        </div>

        {/* Product Search */}
        <div className="mb-8 flex max-w-xl items-center gap-3 border border-[#DED7CB] bg-white px-4 py-3 focus-within:border-[#66734A]">
          <Search size={19} className="shrink-0 text-[#77776F]" />

          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search products or categories..."
            className="w-full bg-transparent text-sm text-[#292B25] outline-none placeholder:text-[#999990]"
          />

          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="text-[#77776F] hover:text-[#292B25]"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Toolbar */}
        <div className="flex flex-col justify-between gap-4 border-y border-[#DED7CB] py-5 sm:flex-row sm:items-center">

          <p className="text-sm text-[#77776F]">
            {isLoading
              ? "Loading products..."
              : `Showing ${products.length} of ${total} products`}
          </p>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setShowFilters((current) => !current)}
              className="inline-flex items-center gap-2 border border-[#DED7CB] px-4 py-2.5 text-sm text-[#292B25] transition hover:bg-[#E4D9C8] lg:hidden"
            >
              <SlidersHorizontal size={16} />
              {showFilters ? "Hide Filters" : "Filters"}
            </button>

            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
              className="border border-[#DED7CB] bg-white px-4 py-2.5 text-sm text-[#292B25] outline-none"
            >
              <option value="newest">Sort: Newest</option>
              <option value="oldest">Sort: Oldest</option>
              <option value="priceLowToHigh">
                Price: Low to High
              </option>
              <option value="priceHighToLow">
                Price: High to Low
              </option>
            </select>
          </div>
        </div>

        {/* Filters + Products */}
        <div className="flex flex-col gap-8 py-10 lg:flex-row">

          {/* Sidebar */}
          <div className={`${showFilters ? "block" : "hidden"} lg:block`}>
            <ShopFilters
              categories={categories}
              categoriesLoading={categoriesLoading}
              categoryError={categoryError}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              maxPrice={maxPrice}
              setMaxPrice={setMaxPrice}
            />

            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 text-sm font-medium text-[#66734A] underline underline-offset-4 hover:text-[#292B25]"
            >
              Reset all filters
            </button>
          </div>

          {/* Product Grid */}
          <div className="min-w-0 flex-1">
            {error ? (
              <div className="py-20 text-center">
                <h3 className="text-xl font-semibold text-[#292B25]">
                  Unable to load products
                </h3>
                <p className="mt-2 text-sm text-red-600">
                  {error}
                </p>

                <button
                  type="button"
                  onClick={() => dispatch(fetchProducts({
                    maxPrice,
                    sort: sortBy,
                    ...(selectedCategory && {
                      category: selectedCategory,
                    }),
                    ...(searchQuery.trim() && {
                      search: searchQuery.trim(),
                    }),
                  }))}
                  className="mt-5 bg-[#66734A] px-5 py-3 text-sm text-white hover:bg-[#53613B]"
                >
                  Try Again
                </button>
              </div>
            ) : isLoading ? (
              <div className="flex min-h-64 items-center justify-center">
                <div className="size-9 animate-spin rounded-full border-4 border-[#DED7CB] border-t-[#66734A]" />
              </div>
            ) : (
              <ProductGrid products={products} />
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export default ShopPage;
