
const categories = [
  "All",
  "Electronics",
  "Fashion",
  "Home & Living",
  "Accessories",
];

function ShopFilters({
  selectedCategory,
  setSelectedCategory,
  maxPrice,
  setMaxPrice,
}) {
  return (
    <aside className="w-full space-y-8 border border-[#DED7CB] bg-white p-6 lg:w-64 lg:shrink-0">

      {/* Categories */}
      <div>
        <h3 className="mb-5 text-sm font-semibold text-[#292B25]">
          Categories
        </h3>

        <div className="space-y-4">
          {categories.map((category) => (
            <label
              key={category}
              className="flex cursor-pointer items-center gap-3 text-sm text-[#77776F]"
            >
              <input
                type="radio"
                name="category"
                checked={selectedCategory === category}
                onChange={() => setSelectedCategory(category)}
                className="accent-[#66734A]"
              />
              {category}
            </label>
          ))}
        </div>
      </div>

      {/* Price Filter */}
      <div className="border-t border-[#DED7CB] pt-6">
        <h3 className="mb-5 text-sm font-semibold text-[#292B25]">
          Maximum Price
        </h3>

        <input
          type="range"
          min="500"
          max="5000"
          step="100"
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#66734A]"
        />

        <div className="mt-3 flex justify-between text-xs text-[#77776F]">
          <span>₹500</span>
          <span className="font-semibold text-[#292B25]">
            ₹{maxPrice.toLocaleString("en-IN")}
          </span>
        </div>
      </div>

    </aside>
  );
}

export default ShopFilters;
