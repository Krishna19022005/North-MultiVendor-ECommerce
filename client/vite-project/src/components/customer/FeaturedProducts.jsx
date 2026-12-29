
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

import ProductGrid from "../customer/ProductGrid";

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
          <ProductGrid products={featuredProducts} />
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
