
import { useState } from "react";
import { SlidersHorizontal, Search, X } from "lucide-react";

import ProductGrid from "../../components/customer/ProductGrid";
import ShopFilters from "../../components/customer/ShopFilters";

import headphones from "../../assets/images/wireless-headphones.png";
import backpack from "../../assets/images/canvas-backpack.png";
import lamp from "../../assets/images/mushroom-lamp.png";
import overshirt from "../../assets/images/olive-shirt.png";

const products = [
  {
    id: 1,
    name: "Minimal Wireless Headphones",
    category: "Electronics",
    price: 2499,
    originalPrice: 2999,
    image: headphones,
  },
  {
    id: 2,
    name: "Everyday Canvas Backpack",
    category: "Accessories",
    price: 1899,
    image: backpack,
  },
  {
    id: 3,
    name: "Minimal Ceramic Table Lamp",
    category: "Home & Living",
    price: 1599,
    originalPrice: 1999,
    image: lamp,
  },
  {
    id: 4,
    name: "Premium Cotton Overshirt",
    category: "Fashion",
    price: 2199,
    image: overshirt,
  },
];

function ShopPage() {
  const [sortBy, setSortBy] = useState("featured");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [maxPrice, setMaxPrice] = useState(5000);
  const [searchQuery, setSearchQuery] = useState("");

  // Filter products
  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      selectedCategory === "All" ||
      product.category === selectedCategory;

    const matchesPrice = product.price <= maxPrice;

    const query = searchQuery.trim().toLowerCase();

    const matchesSearch =
      product.name.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query);

    return matchesCategory && matchesPrice && matchesSearch;
  });

  // Sort products
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === "low-high") return a.price - b.price;
    if (sortBy === "high-low") return b.price - a.price;
    return 0;
  });

  // Reset filters
  const resetFilters = () => {
    setSelectedCategory("All");
    setMaxPrice(5000);
    setSearchQuery("");
    setSortBy("featured");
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
            onChange={(e) => setSearchQuery(e.target.value)}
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
            Showing {sortedProducts.length} of {products.length} products
          </p>

          <div className="flex items-center gap-4">

            <button
              onClick={() => setShowFilters(!showFilters)}
              className="inline-flex items-center gap-2 border border-[#DED7CB] px-4 py-2.5 text-sm text-[#292B25] transition hover:bg-[#E4D9C8] lg:hidden"
            >
              <SlidersHorizontal size={16} />
              {showFilters ? "Hide Filters" : "Filters"}
            </button>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="border border-[#DED7CB] bg-white px-4 py-2.5 text-sm text-[#292B25] outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="low-high">Price: Low to High</option>
              <option value="high-low">Price: High to Low</option>
            </select>

          </div>
        </div>

        {/* Filters + Products */}
        <div className="flex flex-col gap-8 py-10 lg:flex-row">

          {/* Sidebar */}
          <div className={`${showFilters ? "block" : "hidden"} lg:block`}>
            <ShopFilters
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              maxPrice={maxPrice}
              setMaxPrice={setMaxPrice}
            />

            <button
              onClick={resetFilters}
              className="mt-4 text-sm font-medium text-[#66734A] underline underline-offset-4 hover:text-[#292B25]"
            >
              Reset all filters
            </button>
          </div>

          {/* Product Grid */}
          <div className="min-w-0 flex-1">
            <ProductGrid products={sortedProducts} />
          </div>

        </div>
      </div>
    </main>
  );
}

export default ShopPage;
