
import { useState } from "react";
import { Heart, ShoppingBag, LoaderCircle } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import headphones from "../../assets/images/wireless-headphones.png";
import backpack from "../../assets/images/canvas-backpack.png";
import lamp from "../../assets/images/mushroom-lamp.png";
import overshirt from "../../assets/images/olive-shirt.png";

import { addToCart } from "../../features/cart/cartSlice";
import { toggleWishlist } from "../../features/wishlist/wishlistSlice";

const products = [
  {
    productId: "REPLACE_WITH_HEADPHONES_PRODUCT_ID",
    name: "Minimal Wireless Headphones",
    category: "Electronics",
    price: 2499,
    image: headphones,
  },
  {
    productId: "REPLACE_WITH_BACKPACK_PRODUCT_ID",
    name: "Everyday Canvas Backpack",
    category: "Accessories",
    price: 1899,
    image: backpack,
  },
  {
    productId: "REPLACE_WITH_LAMP_PRODUCT_ID",
    name: "Minimal Ceramic Table Lamp",
    category: "Home & Living",
    price: 1599,
    image: lamp,
  },
  {
    productId: "REPLACE_WITH_OVERSHIRT_PRODUCT_ID",
    name: "Premium Cotton Overshirt",
    category: "Fashion",
    price: 2199,
    image: overshirt,
  },
];

function FeaturedProducts() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { isAuthenticated } = useSelector((state) => state.auth);
  const wishlistItems = useSelector((state) => state.wishlist.items);
  const { isUpdating } = useSelector((state) => state.cart);

  const [addingProductId, setAddingProductId] = useState(null);
  const [feedback, setFeedback] = useState("");

  const isWishlisted = (productId) =>
    wishlistItems.some((item) => item.productId === productId);

  const handleWishlist = (product) => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    dispatch(
      toggleWishlist({
        productId: product.productId,
        name: product.name,
        price: product.price,
        image: product.image,
        category: product.category,
      })
    );
  };

  const handleQuickAdd = async (product) => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    if (product.productId.startsWith("REPLACE_WITH_")) {
      setFeedback("This demo product needs a real product ID.");
      return;
    }

    try {
      setAddingProductId(product.productId);
      setFeedback("");

      await dispatch(
        addToCart({
          productId: product.productId,
          quantity: 1,
        })
      ).unwrap();

      setFeedback(`${product.name} added to cart.`);
    } catch (error) {
      setFeedback(
        typeof error === "string"
          ? error
          : "Unable to add this product to cart."
      );
    } finally {
      setAddingProductId(null);
    }
  };

  return (
    <section className="bg-white px-6 py-20 sm:px-10 lg:px-16">
      <div className="mx-auto max-w-[1440px]">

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

        {feedback && (
          <p
            role="status"
            className="mb-5 text-sm text-[#66734A]"
          >
            {feedback}
          </p>
        )}

        <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => {
            const wishlisted = isWishlisted(product.productId);
            const isAdding = addingProductId === product.productId;

            return (
              <div key={product.productId} className="group">
                <div className="relative aspect-[3/4] overflow-hidden bg-[#F3EDE3]">

                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />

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
                    className="absolute bottom-4 left-4 right-4 flex items-center justify-center gap-2 bg-white py-3 text-sm font-medium text-[#292B25] opacity-0 transition duration-300 hover:bg-[#66734A] hover:text-white disabled:cursor-not-allowed disabled:opacity-70 group-hover:opacity-100"
                  >
                    {isAdding ? (
                      <>
                        <LoaderCircle size={16} className="animate-spin" />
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

                <div className="pt-4">
                  <p className="text-xs text-[#77776F]">
                    {product.category}
                  </p>

                  <h3 className="mt-2 text-sm font-medium text-[#292B25]">
                    {product.name}
                  </h3>

                  <p className="mt-2 text-sm font-semibold text-[#292B25]">
                    ₹{product.price.toLocaleString("en-IN")}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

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
