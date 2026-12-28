
import { useEffect, useState } from "react";
import {
  Heart,
  ShoppingBag,
  LoaderCircle,
  ArrowRight,
  AlertCircle,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { fetchFeaturedProducts } from "../../features/products/productSlice";
import { addToCart } from "../../features/cart/cartSlice";
import { toggleWishlist } from "../../features/wishlist/wishlistSlice";

function FeaturedProducts() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { isAuthenticated } = useSelector((state) => state.auth);

  const {
    featuredProducts,
    isFeaturedLoading,
  } = useSelector((state) => state.products);

  const wishlistItems = useSelector(
    (state) => state.wishlist.items
  );

  const { isUpdating } = useSelector(
    (state) => state.cart
  );

  const [addingProductId, setAddingProductId] = useState(null);
  const [feedback, setFeedback] = useState({
    type: "",
    message: "",
  });

  useEffect(() => {
    dispatch(fetchFeaturedProducts());
  }, [dispatch]);

  const isWishlisted = (productId) =>
    wishlistItems.some(
      (item) => String(item.productId) === String(productId)
    );

  const handleWishlist = (product) => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    const productId = String(product._id || product.id);

    dispatch(
      toggleWishlist({
        productId,
        name: product.name,
        price: product.price,
        image: product.images?.[0]?.url || "",
        category:
          typeof product.category === "object"
            ? product.category?.name || ""
            : product.category || "",
      })
    );
  };

  const handleQuickAdd = async (product) => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    const productId = String(product._id || product.id);

    if (!productId || productId === "undefined") {
      setFeedback({
        type: "error",
        message: "Unable to identify this product.",
      });
      return;
    }

    try {
      setAddingProductId(productId);
      setFeedback({ type: "", message: "" });

      await dispatch(
        addToCart({
          productId,
          quantity: 1,
        })
      ).unwrap();

      setFeedback({
        type: "success",
        message: `${product.name} added to cart.`,
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          typeof error === "string"
            ? error
            : "Unable to add this product to cart.",
      });
    } finally {
      setAddingProductId(null);
    }
  };

  return (
    <section className="bg-white px-6 py-20 sm:px-10 lg:px-16">
      <div className="mx-auto max-w-[1440px]">

        {/* Section Header */}
        <div className="mb-10 flex items-end justify-between">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-[#66734A]">
              Our Selection
            </p>

            <h2 className="text-3xl font-semibold text-[#292B25] sm:text-4xl">
              Trending Now
            </h2>
          </div>

          <Link
            to="/shop"
            className="hidden text-sm font-medium text-[#66734A] transition hover:text-[#292B25] sm:block"
          >
            View All Products →
          </Link>
        </div>

        {/* Feedback */}
        {feedback.message && (
          <div
            role="status"
            aria-live="polite"
            className={`mb-5 flex items-center gap-2 text-sm ${
              feedback.type === "success"
                ? "text-[#54805B]"
                : "text-red-600"
            }`}
          >
            {feedback.type === "error" && (
              <AlertCircle size={16} />
            )}

            {feedback.message}
          </div>
        )}

        {/* Loading */}
        {isFeaturedLoading && featuredProducts.length === 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="animate-pulse">
                <div className="aspect-[3/4] bg-[#F3EDE3]" />
                <div className="mt-4 h-3 w-1/3 bg-[#F3EDE3]" />
                <div className="mt-3 h-4 w-2/3 bg-[#F3EDE3]" />
                <div className="mt-3 h-4 w-1/4 bg-[#F3EDE3]" />
              </div>
            ))}
          </div>
        )}

        {/* Products */}
        {!isFeaturedLoading && featuredProducts.length > 0 && (
          <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => {
              const productId = String(product._id || product.id);
              const imageUrl = product.images?.[0]?.url || "";
              const imageAlt =
                product.images?.[0]?.alt || product.name;

              const categoryName =
                typeof product.category === "object"
                  ? product.category?.name || ""
                  : product.category || "";

              const wishlisted = isWishlisted(productId);
              const isAdding = addingProductId === productId;

              return (
                <div key={productId} className="group">
                  <div className="relative aspect-[3/4] overflow-hidden bg-[#F3EDE3]">

                    {/* Product Image */}
                    <Link
                      to={`/product/${productId}`}
                      aria-label={`View ${product.name}`}
                    >
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={imageAlt}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-sm text-[#77776F]">
                          No image available
                        </div>
                      )}
                    </Link>

                    {/* Wishlist */}
                    <button
                      type="button"
                      onClick={() => handleWishlist(product)}
                      aria-label={
                        wishlisted
                          ? `Remove ${product.name} from wishlist`
                          : `Add ${product.name} to wishlist`
                      }
                      aria-pressed={wishlisted}
                      className={`absolute right-4 top-4 grid size-10 place-items-center rounded-full bg-white shadow-sm transition hover:bg-[#66734A] hover:text-white ${
                        wishlisted
                          ? "text-red-500"
                          : "text-[#292B25]"
                      }`}
                    >
                      <Heart
                        size={18}
                        fill={wishlisted ? "currentColor" : "none"}
                      />
                    </button>

                    {/* Quick Add */}
                    <button
                      type="button"
                      onClick={() => handleQuickAdd(product)}
                      disabled={isAdding || isUpdating}
                      className="absolute bottom-4 left-4 right-4 flex items-center justify-center gap-2 bg-white py-3 text-sm font-medium text-[#292B25] opacity-0 transition duration-300 hover:bg-[#66734A] hover:text-white disabled:cursor-not-allowed disabled:opacity-70 group-hover:opacity-100 focus:opacity-100"
                    >
                      {isAdding ? (
                        <>
                          <LoaderCircle
                            size={16}
                            className="animate-spin"
                          />
                          Adding...
                        </>
                      ) : (
                        <>
                          <ShoppingBag size={16} />
                          Quick Add
                        </>
                      )}
                    </button>
                  </div>

                  {/* Product Details */}
                  <div className="pt-4">
                    <p className="text-xs text-[#77776F]">
                      {categoryName}
                    </p>

                    <Link to={`/product/${productId}`}>
                      <h3 className="mt-2 text-sm font-medium text-[#292B25] transition hover:text-[#66734A]">
                        {product.name}
                      </h3>
                    </Link>

                    <p className="mt-2 text-sm font-semibold text-[#292B25]">
                      ₹{Number(product.price || 0).toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Empty State */}
        {!isFeaturedLoading && featuredProducts.length === 0 && (
          <div className="py-16 text-center">
            <p className="text-lg font-medium text-[#292B25]">
              No featured products available right now.
            </p>

            <p className="mt-2 text-sm text-[#77776F]">
              Explore our complete collection instead.
            </p>

            <Link
              to="/shop"
              className="mt-5 inline-flex items-center gap-2 bg-[#66734A] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#292B25]"
            >
              Explore Products
              <ArrowRight size={16} />
            </Link>
          </div>
        )}

        {/* Mobile View All */}
        <div className="mt-10 text-center sm:hidden">
          <Link
            to="/shop"
            className="text-sm font-medium text-[#66734A]"
          >
            View All Products →
          </Link>
        </div>

      </div>
    </section>
  );
}

export default FeaturedProducts;
