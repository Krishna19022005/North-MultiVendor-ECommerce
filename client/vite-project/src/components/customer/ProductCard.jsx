
import { Heart, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { toggleWishlist } from "../../features/wishlist/wishlistSlice";
import { addToCart } from "../../features/cart/cartSlice";

function ProductCard({ product }) {
  const dispatch = useDispatch();

  // Get wishlist items from Redux
  const wishlistItems = useSelector(
    (state) => state.wishlist.items
  );

  // Check whether product is already wishlisted
  const isWishlisted = wishlistItems.some(
    (item) =>
      item.productId === String(product._id || product.id)
  );

  // Check product stock
  const stock = Number(product.stock ?? 0);
  const isOutOfStock = !Number.isFinite(stock) || stock < 1;

  // Handle wishlist
  const handleWishlist = () => {
    dispatch(
      toggleWishlist({
        productId: String(product._id || product.id),
        name: product.name,
        price: product.price,
        image: product.image,
        category: product.category,
      })
    );
  };

  // Handle Quick Add to Cart
  const handleQuickAdd = () => {
    if (isOutOfStock) return;

    const productId = String(product._id || product.id);

    dispatch(
      addToCart({
        cartItemId: `${productId}-default`,
        productId,
        name: product.name,
        price: product.price,
        image: product.image,
        selectedColor: "",
        selectedSize: "",
        quantity: 1,
        stock,
      })
    );
  };

  return (
    <article className="group min-w-0">

      {/* Product Image */}
      <div className="relative aspect-[3/4] overflow-hidden bg-[#E4D9C8]">

        <Link to={`/products/${product._id || product.id}`}>
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Wishlist Button */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={
            isWishlisted
              ? "Remove from wishlist"
              : "Add to wishlist"
          }
          className={`absolute right-3 top-3 grid size-10 place-items-center rounded-full shadow-sm transition ${
            isWishlisted
              ? "bg-[#66734A] text-white"
              : "bg-white text-[#292B25] hover:bg-[#66734A] hover:text-white"
          }`}
        >
          <Heart
            size={18}
            fill={isWishlisted ? "currentColor" : "none"}
          />
        </button>

        {/* Quick Add Button */}
        <button
          type="button"
          onClick={handleQuickAdd}
          disabled={isOutOfStock}
          className="absolute bottom-3 left-3 right-3 flex items-center justify-center gap-2 bg-white py-3 text-sm font-medium text-[#292B25] opacity-100 transition hover:bg-[#66734A] hover:text-white disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-600 sm:opacity-0 sm:group-hover:opacity-100"
        >
          <ShoppingBag size={16} />

          {isOutOfStock ? "Out of Stock" : "Quick Add"}
        </button>

      </div>

      {/* Product Information */}
      <div className="pt-4">

        <p className="text-xs text-[#77776F]">
          {typeof product.category === "object"
            ? product.category?.name || "Product"
            : product.category || "Product"}
        </p>

        <Link to={`/products/${product._id || product.id}`}>
          <h3 className="mt-2 line-clamp-2 text-sm font-medium text-[#292B25] transition hover:text-[#66734A]">
            {product.name}
          </h3>
        </Link>

        {/* Product Price */}
        <div className="mt-2 flex items-center gap-2">

          <p className="text-sm font-semibold text-[#292B25]">
            ₹{Number(product.price).toLocaleString("en-IN")}
          </p>

          {product.originalPrice && (
            <p className="text-xs text-[#77776F] line-through">
              ₹{Number(product.originalPrice).toLocaleString("en-IN")}
            </p>
          )}

        </div>

      </div>

    </article>
  );
}

export default ProductCard;
