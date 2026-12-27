
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  MapPin,
  Plus,
  ShoppingBag,
  CreditCard,
  Truck,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import { fetchCart } from "../../features/cart/cartSlice";
import { fetchAddresses } from "../../features/addresses/addressSlice";
import {
  placeOrder,
  clearOrderMessages,
} from "../../features/orders/orderSlice";

function CheckoutPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cod");

  const { items, subtotal, isLoading: isCartLoading } = useSelector(
    (state) => state.cart
  );

  const {
    addresses,
    isLoading: isAddressLoading,
    error: addressError,
  } = useSelector((state) => state.addresses);

  const {
    isSubmitting,
    error: orderError,
  } = useSelector((state) => state.orders);

  const { isAuthenticated, isInitialized } = useSelector(
    (state) => state.auth
  );

  useEffect(() => {
    if (isInitialized && isAuthenticated) {
      dispatch(fetchCart());
      dispatch(fetchAddresses());
    }
  }, [dispatch, isInitialized, isAuthenticated]);

  useEffect(() => {
    if (addresses.length > 0 && !selectedAddressId) {
      const defaultAddress = addresses.find(
        (address) => address.isDefault
      );

      setSelectedAddressId(
        defaultAddress?._id || addresses[0]._id
      );
    }
  }, [addresses, selectedAddressId]);

  useEffect(() => {
    return () => {
      dispatch(clearOrderMessages());
    };
  }, [dispatch]);

  const selectedAddress = useMemo(
    () =>
      addresses.find(
        (address) => address._id === selectedAddressId
      ),
    [addresses, selectedAddressId]
  );

  const shippingFee = items.reduce((total, item) => {
    const product = item.product;
    if (!product) return total;

    return total;
  }, 0);

  // The backend currently calculates shipping per seller.
  // This is an estimate only; the server response is authoritative.
  const estimatedTotal = subtotal;

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      return;
    }

    try {
      const result = await dispatch(
        placeOrder({
          addressId: selectedAddressId,
          paymentMethod,
        })
      ).unwrap();

      if (!result.order?._id) {
        throw new Error("Order was created but no order ID was returned.");
      }

      if (paymentMethod === "cod") {
        navigate(`/order-confirmation/${result.order._id}`, {
          replace: true,
        });
      } else {
        // Razorpay payment window will be integrated in the next step.
        navigate(`/payment/${result.order._id}`, {
          replace: true,
        });
      }
    } catch (error) {
      console.error("Checkout error:", error);
    }
  };

  if (!isInitialized || isCartLoading || isAddressLoading) {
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
          <ShoppingBag
            size={38}
            className="mx-auto text-[#66734A]"
          />
          <h1 className="mt-5 text-2xl font-semibold text-[#292B25]">
            Login Required
          </h1>
          <p className="mt-3 text-sm text-[#77776F]">
            Please log in to continue with checkout.
          </p>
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

  if (items.length === 0) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#F3EDE3] px-6">
        <div className="text-center">
          <ShoppingBag
            size={38}
            className="mx-auto text-[#66734A]"
          />
          <h1 className="mt-5 text-2xl font-semibold text-[#292B25]">
            Your cart is empty
          </h1>
          <Link
            to="/shop"
            className="mt-6 inline-flex bg-[#66734A] px-7 py-3.5 text-sm font-medium text-white"
          >
            Continue Shopping
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F3EDE3] px-6 py-12 sm:px-10 lg:px-16">
      <div className="mx-auto max-w-[1280px]">
        <div className="mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#66734A]">
            Almost There
          </p>
          <h1 className="mt-3 text-4xl font-semibold text-[#292B25]">
            Checkout
          </h1>
          <p className="mt-3 text-sm text-[#77776F]">
            Confirm your delivery details and place your order.
          </p>
        </div>

        {(orderError || addressError) && (
          <div
            className="mb-6 flex items-center gap-3 border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            role="alert"
          >
            <AlertCircle size={18} />
            {orderError || addressError}
          </div>
        )}

        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_380px]">
          <div className="space-y-8">
            {/* DELIVERY ADDRESS */}
            <section className="border border-[#DED7CB] bg-white p-6 sm:p-8">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <MapPin className="text-[#66734A]" size={21} />
                  <h2 className="text-xl font-semibold text-[#292B25]">
                    Delivery Address
                  </h2>
                </div>

                <Link
                  to="/addresses"
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#66734A] hover:text-[#292B25]"
                >
                  <Plus size={16} />
                  Add Address
                </Link>
              </div>

              {addresses.length === 0 ? (
                <div className="mt-7 border border-dashed border-[#DED7CB] p-8 text-center">
                  <MapPin
                    size={30}
                    className="mx-auto text-[#66734A]"
                  />
                  <p className="mt-4 font-medium text-[#292B25]">
                    No saved addresses
                  </p>
                  <p className="mt-2 text-sm text-[#77776F]">
                    Add a delivery address before placing your order.
                  </p>
                  <Link
                    to="/addresses"
                    className="mt-5 inline-flex bg-[#66734A] px-6 py-3 text-sm font-medium text-white"
                  >
                    Add Delivery Address
                  </Link>
                </div>
              ) : (
                <div className="mt-7 space-y-4">
                  {addresses.map((address) => (
                    <label
                      key={address._id}
                      className={`flex cursor-pointer gap-4 border p-5 transition ${
                        selectedAddressId === address._id
                          ? "border-[#66734A] bg-[#F3EDE3]/60"
                          : "border-[#DED7CB] hover:border-[#A9B58F]"
                      }`}
                    >
                      <input
                        type="radio"
                        name="deliveryAddress"
                        value={address._id}
                        checked={selectedAddressId === address._id}
                        onChange={() =>
                          setSelectedAddressId(address._id)
                        }
                        className="mt-1 accent-[#66734A]"
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold text-[#292B25]">
                            {address.fullName}
                          </p>

                          {address.isDefault && (
                            <span className="bg-[#E4D9C8] px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#66734A]">
                              Default
                            </span>
                          )}
                        </div>

                        <p className="mt-2 text-sm leading-6 text-[#77776F]">
                          {address.addressLine1}
                          {address.addressLine2 &&
                            `, ${address.addressLine2}`}
                          {address.landmark &&
                            `, ${address.landmark}`}
                          <br />
                          {address.city}, {address.state} -{" "}
                          {address.postalCode}
                          <br />
                          {address.country}
                        </p>

                        <p className="mt-2 text-sm text-[#292B25]">
                          Phone: {address.phone}
                        </p>
                      </div>

                      {selectedAddressId === address._id && (
                        <CheckCircle2
                          size={20}
                          className="shrink-0 text-[#66734A]"
                        />
                      )}
                    </label>
                  ))}
                </div>
              )}
            </section>

            {/* PAYMENT METHOD */}
            <section className="border border-[#DED7CB] bg-white p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <CreditCard
                  size={21}
                  className="text-[#66734A]"
                />
                <h2 className="text-xl font-semibold text-[#292B25]">
                  Payment Method
                </h2>
              </div>

              <div className="mt-7 space-y-4">
                <label
                  className={`flex cursor-pointer items-center gap-4 border p-5 transition ${
                    paymentMethod === "cod"
                      ? "border-[#66734A] bg-[#F3EDE3]/60"
                      : "border-[#DED7CB] hover:border-[#A9B58F]"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cod"
                    checked={paymentMethod === "cod"}
                    onChange={() => setPaymentMethod("cod")}
                    className="accent-[#66734A]"
                  />

                  <Truck
                    size={21}
                    className="text-[#66734A]"
                  />

                  <div>
                    <p className="font-semibold text-[#292B25]">
                      Cash on Delivery
                    </p>
                    <p className="mt-1 text-xs text-[#77776F]">
                      Pay when your order arrives.
                    </p>
                  </div>
                </label>

                <label
                  className={`flex cursor-pointer items-center gap-4 border p-5 transition ${
                    paymentMethod === "razorpay"
                      ? "border-[#66734A] bg-[#F3EDE3]/60"
                      : "border-[#DED7CB] hover:border-[#A9B58F]"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="razorpay"
                    checked={paymentMethod === "razorpay"}
                    onChange={() => setPaymentMethod("razorpay")}
                    className="accent-[#66734A]"
                  />

                  <CreditCard
                    size={21}
                    className="text-[#66734A]"
                  />

                  <div>
                    <p className="font-semibold text-[#292B25]">
                      Online Payment
                    </p>
                    <p className="mt-1 text-xs text-[#77776F]">
                      Pay securely using Razorpay.
                    </p>
                  </div>
                </label>
              </div>
            </section>
          </div>

          {/* ORDER SUMMARY */}
          <aside className="border border-[#DED7CB] bg-white p-6 lg:sticky lg:top-28">
            <h2 className="text-xl font-semibold text-[#292B25]">
              Order Summary
            </h2>

            <div className="mt-6 space-y-5">
              {items.map((item) => {
                const product = item.product;

                if (!product) return null;

                return (
                  <div
                    key={product._id}
                    className="flex gap-4"
                  >
                    <div className="size-16 shrink-0 overflow-hidden bg-[#E4D9C8]">
                      {product.images?.[0]?.url && (
                        <img
                          src={product.images[0].url}
                          alt={product.name}
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-sm font-medium text-[#292B25]">
                        {product.name}
                      </p>
                      <p className="mt-1 text-xs text-[#77776F]">
                        Quantity: {item.quantity}
                      </p>
                    </div>

                    <p className="shrink-0 text-sm font-semibold text-[#292B25]">
                      ₹{(
                        product.price * item.quantity
                      ).toLocaleString("en-IN")}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-7 space-y-4 border-t border-[#DED7CB] pt-6">
              <div className="flex justify-between text-sm text-[#77776F]">
                <span>Subtotal</span>
                <span>
                  ₹{subtotal.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="flex justify-between text-sm text-[#77776F]">
                <span>Shipping</span>
                <span>Calculated by server</span>
              </div>

              <div className="flex justify-between border-t border-[#DED7CB] pt-5">
                <span className="font-semibold text-[#292B25]">
                  Estimated Total
                </span>
                <span className="text-xl font-semibold text-[#292B25]">
                  ₹{estimatedTotal.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handlePlaceOrder}
              disabled={
                !selectedAddress ||
                isSubmitting ||
                items.length === 0
              }
              className="mt-7 flex w-full items-center justify-center gap-2 bg-[#66734A] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#292B25] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting
                ? "Processing..."
                : paymentMethod === "cod"
                  ? "Place Order"
                  : "Continue to Payment"}
            </button>

            {!selectedAddress && addresses.length > 0 && (
              <p className="mt-3 text-center text-xs text-red-600">
                Please select a delivery address.
              </p>
            )}

            <p className="mt-4 text-center text-xs leading-5 text-[#77776F]">
              By placing your order, you agree to our terms and conditions.
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default CheckoutPage;
