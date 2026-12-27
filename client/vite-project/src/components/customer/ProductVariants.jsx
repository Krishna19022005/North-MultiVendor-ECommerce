
function ProductVariants({
  colors = [],
  sizes = [],
  selectedColor,
  setSelectedColor,
  selectedSize,
  setSelectedSize,
}) {
  return (
    <div className="mt-6 space-y-6">

      {/* Color Selection */}
      {colors.length > 0 && (
        <div>
          <div className="mb-3 flex items-center gap-2">
            <h3 className="text-sm font-medium text-[#292B25]">
              Color:
            </h3>

            <span className="text-sm text-[#77776F]">
              {selectedColor?.name}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {colors.map((color) => (
              <button
                key={color.name}
                type="button"
                onClick={() => setSelectedColor(color)}
                aria-label={`Select ${color.name}`}
                aria-pressed={selectedColor?.name === color.name}
                className={`grid size-9 place-items-center rounded-full border-2 transition ${
                  selectedColor?.name === color.name
                    ? "border-[#66734A] ring-2 ring-[#66734A]/20"
                    : "border-transparent"
                }`}
              >
                <span
                  className="size-7 rounded-full border border-black/10"
                  style={{ backgroundColor: color.hex }}
                />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Size Selection */}
      {sizes.length > 0 && (
        <div>
          <h3 className="mb-3 text-sm font-medium text-[#292B25]">
            Select Size
          </h3>

          <div className="flex flex-wrap gap-3">
            {sizes.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setSelectedSize(size)}
                aria-pressed={selectedSize === size}
                className={`min-w-12 border px-4 py-2.5 text-sm transition ${
                  selectedSize === size
                    ? "border-[#66734A] bg-[#66734A] text-white"
                    : "border-[#DED7CB] bg-white text-[#292B25] hover:border-[#66734A]"
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}

export default ProductVariants;
