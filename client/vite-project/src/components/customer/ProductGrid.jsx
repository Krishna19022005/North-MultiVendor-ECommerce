
import ProductCard from "./ProductCard";

function ProductGrid({ products }) {
  if (!products || products.length === 0) {
    return (
      <div className="py-20 text-center">
        <h3 className="text-xl font-semibold text-[#292B25]">
          No products found
        </h3>
        <p className="mt-2 text-sm text-[#77776F]">
          Try changing your filters or search criteria.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product) => (
        <ProductCard
          key={product._id || product.id}
          product={product}
        />
      ))}
    </div>
  );
}

export default ProductGrid;
