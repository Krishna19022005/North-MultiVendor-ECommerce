
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Heart, ShoppingBag, Minus, Plus } from "lucide-react";

import {
  fetchProductById,
  clearSelectedProduct,
} from "../../features/products/productSlice";

import { addToCart } from "../../features/cart/cartSlice";
import { toggleWishlist } from "../../features/wishlist/wishlistSlice";

import ProductGallery from "../../components/customer/ProductGallery";
import ProductReviews from "../../components/customer/ProductReviews";
function ProductDetailsPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    selectedProduct: product,
    isDetailsLoading,
    detailsError,
  } = useSelector((state) => state.products);

  const wishlistItems = useSelector(
    (state) => state.wishlist.items
  );

  const { isAuthenticated, isInitialized } = useSelector(
    (state) => state.auth
  );

  const cartUpdating = useSelector(
    (state) => state.cart.isUpdating
  );

  const [quantity, setQuantity] = useState(1);
  const [cartMessage, setCartMessage] = useState("");
  const [cartError, setCartError] = useState("");

  useEffect(() => {
    dispatch(fetchProductById(id));

    return () => {
      dispatch(clearSelectedProduct());
    };
  }, [dispatch, id]);

  useEffect(() => {
    setQuantity(1);
    setCartMessage("");
    setCartError("");
  }, [id]);

  if (isDetailsLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#F3EDE3]">
        <div className="size-9 animate-spin rounded-full border-4 border-[#DED7CB] border-t-[#66734A]" />
      </div>
    );
  }

  if (detailsError || !product) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#F3EDE3] px-6">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-[#292B25]">
            Product Not Found
          </h2>
          <p className="mt-3 text-sm text-[#77776F]">
            {detailsError || "This product is unavailable."}
          </p>
        </div>
      </div>
    );
  }

  const productId = product._id;
  const images = product.images?.map((image) => image.url) || [];

  const isWishlisted = wishlistItems.some(
    (item) => item.productId === productId
  );

  const discount = product.compareAtPrice
    ? Math.round(
        ((product.compareAtPrice - product.price) /
          product.compareAtPrice) *
          100
      )
    : null;

  const handleAddToCart = async () => {
    if (!isInitialized) return;

    if (!isAuthenticated) {
      navigate("/login", {
        state: { from: `/products/${productId}` },
      });
      return;
    }

    try {
      setCartMessage("");
      setCartError("");

      await dispatch(
        addToCart({ productId, quantity })
      ).unwrap();

      setCartMessage("Product added to your cart.");
    } catch (error) {
      setCartError(
        typeof error === "string"
          ? error
          : "Unable to add this product."
      );
    }
  };

  const handleWishlist = () => {
    dispatch(
      toggleWishlist({
        productId,
        name: product.name,
        price: product.price,
        image: images[0] || "",
        category: product.category?.name || "",
      })
    );
  };

  return (
    <main className="min-h-[calc(100vh-108px)] bg-[#F3EDE3] px-6 py-6 sm:px-10 lg:px-16 lg:py-5">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">

          <ProductGallery
            images={images}
            productName={product.name}
            discount={discount}
          />

          <div className="flex flex-col justify-center">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#66734A]">
              {product.category?.name || "Product"}
            </p>

            <h1 className="mt-3 text-2xl font-semibold leading-tight text-[#292B25] sm:text-3xl">
              {product.name}
            </h1>

            {product.brand && (
              <p className="mt-2 text-sm text-[#77776F]">
                Brand: {product.brand}
              </p>
            )}

            <div className="mt-5 flex items-center gap-3">
              <span className="text-2xl font-semibold text-[#292B25]">
                ₹{product.price.toLocaleString("en-IN")}
              </span>

              {product.compareAtPrice && (
                <>
                  <span className="text-sm text-[#77776F] line-through">
                    ₹{product.compareAtPrice.toLocaleString("en-IN")}
                  </span>
                  <span className="text-sm font-medium text-[#54805B]">
                    {discount}% OFF
                  </span>
                </>
              )}
            </div>

            <p className="mt-4 max-w-lg text-sm leading-7 text-[#77776F]">
              {product.description}
            </p>

            {product.store?.name && (
              <p className="mt-3 text-sm text-[#77776F]">
                Sold by: {product.store.name}
              </p>
            )}

            <p className={`mt-5 text-sm ${
              product.stock > 0 ? "text-[#54805B]" : "text-red-600"
            }`}>
              {product.stock > 0
                ? `${product.stock} available`
                : "Out of stock"}
            </p>

            {product.stock > 0 && (
              <div className="mt-5">
                <p className="mb-2 text-sm font-medium text-[#292B25]">
                  Quantity
                </p>

                <div className="flex w-fit items-center border border-[#DED7CB] bg-white">
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((current) => Math.max(1, current - 1))
                    }
                    disabled={quantity <= 1}
                    className="p-2.5 hover:bg-[#F3EDE3] disabled:opacity-40"
                    aria-label="Decrease quantity"
                  >
                    <Minus size={15} />
                  </button>

                  <span className="min-w-10 text-center text-sm">
                    {quantity}
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((current) =>
                        Math.min(product.stock, current + 1)
                      )
                    }
                    disabled={quantity >= product.stock}
                    className="p-2.5 hover:bg-[#F3EDE3] disabled:opacity-40"
                    aria-label="Increase quantity"
                  >
                    <Plus size={15} />
                  </button>
                </div>
              </div>
            )}

            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={
                  product.stock <= 0 ||
                  cartUpdating ||
                  !isInitialized
                }
                className="flex flex-1 items-center justify-center gap-2 bg-[#66734A] px-5 py-3.5 text-sm font-medium text-white transition hover:bg-[#292B25] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ShoppingBag size={17} />
                {cartUpdating
                  ? "Adding..."
                  : product.stock <= 0
                    ? "Out of Stock"
                    : "Add to Cart"}
              </button>

              <button
                type="button"
                onClick={handleWishlist}
                aria-label={
                  isWishlisted ? "Remove from wishlist" : "Add to wishlist"
                }
                aria-pressed={isWishlisted}
                className={`border px-5 py-3.5 transition ${
                  isWishlisted
                    ? "border-[#66734A] bg-[#66734A] text-white"
                    : "border-[#DED7CB] text-[#292B25] hover:border-[#66734A]"
                }`}
              >
                <Heart
                  size={18}
                  fill={isWishlisted ? "currentColor" : "none"}
                />
              </button>
            </div>

            {cartMessage && (
              <p className="mt-3 text-sm text-[#54805B]" role="status">
                {cartMessage}
              </p>
            )}

            {cartError && (
              <p className="mt-3 text-sm text-red-600" role="alert">
                {cartError}
              </p>
            )}
          </div>
        </div>
      </div>
      <ProductReviews productId={product._id} />
    </main>
    
  );
}

export default ProductDetailsPage;
