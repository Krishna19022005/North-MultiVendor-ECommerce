
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";

import {
  fetchCart,
  updateQuantity,
  removeFromCart,
} from "../../features/cart/cartSlice";

function CartPage() {
  const dispatch = useDispatch();

  const {
    items,
    totalItems,
    subtotal,
    isLoading,
    isUpdating,
    error,
  } = useSelector((state) => state.cart);

  const { isAuthenticated, isInitialized } = useSelector(
    (state) => state.auth
  );

  useEffect(() => {
    if (isInitialized && isAuthenticated) {
      dispatch(fetchCart());
    }
  }, [dispatch, isInitialized, isAuthenticated]);

  const handleQuantityChange = (productId, quantity) => {
    dispatch(updateQuantity({ productId, quantity }));
  };

  const handleRemove = (productId) => {
    dispatch(removeFromCart(productId));
  };

  if (!isInitialized || isLoading) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#F3EDE3]">
        <div className="size-9 animate-spin rounded-full border-4 border-[#DED7CB] border-t-[#66734A]" />
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#F3EDE3] px-6">
        <div className="text-center">
          <ShoppingBag size={36} className="mx-auto text-[#66734A]" />

          <h1 className="mt-5 text-2xl font-semibold text-[#292B25]">
            Login to view your cart
          </h1>

          <Link
            to="/login"
            className="mt-6 inline-flex bg-[#66734A] px-7 py-3.5 text-sm font-medium text-white"
          >
            Login
          </Link>
        </div>
      </main>
    );
  }

  if (error && items.length === 0) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#F3EDE3] px-6">
        <div className="text-center">
          <p className="text-sm text-red-600">{error}</p>

          <button
            type="button"
            onClick={() => dispatch(fetchCart())}
            className="mt-5 bg-[#66734A] px-6 py-3 text-sm text-white"
          >
            Try Again
          </button>
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#F3EDE3] px-6">
        <div className="text-center">
          <div className="mx-auto grid size-20 place-items-center rounded-full bg-[#E4D9C8]">
            <ShoppingBag size={32} className="text-[#66734A]" />
          </div>

          <h1 className="mt-6 text-2xl font-semibold text-[#292B25]">
            Your Cart is Empty
          </h1>

          <p className="mt-3 text-sm text-[#77776F]">
            Looks like you haven't added anything to your cart yet.
          </p>

          <Link
            to="/shop"
            className="mt-7 inline-flex bg-[#66734A] px-7 py-3.5 text-sm font-medium text-white transition hover:bg-[#292B25]"
          >
            Continue Shopping
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F3EDE3] px-6 py-12 sm:px-10 lg:px-16">
      <div className="mx-auto max-w-[1440px]">
        {/* HEADER */}
        <div className="mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#66734A]">
            Your Selection
          </p>

          <h1 className="mt-3 text-4xl font-semibold text-[#292B25]">
            Shopping Cart
          </h1>

          <p className="mt-3 text-sm text-[#77776F]">
            {totalItems} {totalItems === 1 ? "item" : "items"} in your cart
          </p>
        </div>

        {error && (
          <p className="mb-5 text-sm text-red-600" role="alert">
            {error}
          </p>
        )}

        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_360px]">
          {/* CART ITEMS */}
          <div className="space-y-5">
            {items.map((item) => {
              const product = item.product;

              if (!product) return null;

              const productId = product._id;
              const image = product.images?.[0]?.url;

              return (
                <div
                  key={productId}
                  className="flex flex-col gap-5 border border-[#DED7CB] bg-white p-5 sm:flex-row"
                >
                  <Link
                    to={`/products/${productId}`}
                    className="h-36 w-full shrink-0 bg-[#E4D9C8] sm:w-32"
                  >
                    {image ? (
                      <img
                        src={image}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="grid h-full place-items-center text-sm text-[#77776F]">
                        No image
                      </div>
                    )}
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
                    <div>
                      <Link
                        to={`/products/${productId}`}
                        className="font-medium text-[#292B25] hover:text-[#66734A]"
                      >
                        {product.name}
                      </Link>

                      <p className="mt-3 text-sm font-semibold text-[#292B25]">
                        ₹{product.price.toLocaleString("en-IN")}
                      </p>

                      <p className="mt-1 text-xs text-[#77776F]">
                        {product.stock > 0
                          ? `${product.stock} available`
                          : "Currently unavailable"}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4">
                      {/* QUANTITY */}
                      <div className="flex items-center border border-[#DED7CB]">
                        <button
                          type="button"
                          onClick={() =>
                            handleQuantityChange(
                              productId,
                              item.quantity - 1
                            )
                          }
                          disabled={item.quantity <= 1 || isUpdating}
                          className="p-2.5 hover:bg-[#F3EDE3] disabled:opacity-40"
                          aria-label="Decrease quantity"
                        >
                          <Minus size={14} />
                        </button>

                        <span className="min-w-10 text-center text-sm">
                          {item.quantity}
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            handleQuantityChange(
                              productId,
                              item.quantity + 1
                            )
                          }
                          disabled={
                            item.quantity >= product.stock || isUpdating
                          }
                          className="p-2.5 hover:bg-[#F3EDE3] disabled:opacity-40"
                          aria-label="Increase quantity"
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      {/* ITEM TOTAL AND REMOVE */}
                      <div className="flex items-center gap-5">
                        <p className="text-sm font-semibold text-[#292B25]">
                          ₹{(
                            product.price * item.quantity
                          ).toLocaleString("en-IN")}
                        </p>

                        <button
                          type="button"
                          onClick={() => handleRemove(productId)}
                          disabled={isUpdating}
                          className="text-[#77776F] transition hover:text-red-600 disabled:opacity-40"
                          aria-label={`Remove ${product.name}`}
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            <Link
              to="/shop"
              className="inline-flex items-center gap-2 pt-3 text-sm font-medium text-[#66734A] hover:text-[#292B25]"
            >
              ← Continue Shopping
            </Link>
          </div>

          {/* ORDER SUMMARY */}
          <aside className="border border-[#DED7CB] bg-white p-6 lg:sticky lg:top-28">
            <h2 className="text-lg font-semibold text-[#292B25]">
              Order Summary
            </h2>

            <div className="mt-6 space-y-4 border-b border-[#DED7CB] pb-6">
              <div className="flex justify-between text-sm text-[#77776F]">
                <span>Subtotal ({totalItems} items)</span>
                <span>₹{subtotal.toLocaleString("en-IN")}</span>
              </div>

              <div className="flex justify-between text-sm text-[#77776F]">
                <span>Shipping</span>
                <span>Calculated at checkout</span>
              </div>
            </div>

            <div className="mt-6 flex justify-between">
              <span className="font-semibold text-[#292B25]">
                Subtotal
              </span>

              <span className="text-lg font-semibold text-[#292B25]">
                ₹{subtotal.toLocaleString("en-IN")}
              </span>
            </div>

            {/* CHECKOUT BUTTON */}
            <Link
              to="/checkout"
              className="mt-7 block w-full bg-[#66734A] px-6 py-4 text-center text-sm font-medium text-white transition hover:bg-[#292B25]"
            >
              Proceed to Checkout
            </Link>

            <p className="mt-4 text-center text-xs text-[#77776F]">
              Shipping and final total will be calculated at checkout.
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default CartPage;
