
import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { CheckCircle2, Package, ShoppingBag } from "lucide-react";

import { fetchOrderById } from "../../features/orders/orderSlice";

function OrderConfirmationPage() {
  const { orderId } = useParams();
  const dispatch = useDispatch();

  const { selectedOrder, isDetailsLoading, error } = useSelector(
    (state) => state.orders
  );

  useEffect(() => {
    if (orderId) {
      dispatch(fetchOrderById(orderId));
    }
  }, [dispatch, orderId]);

  if (isDetailsLoading || !selectedOrder) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#F3EDE3]">
        <div className="size-9 animate-spin rounded-full border-4 border-[#DED7CB] border-t-[#66734A]" />
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#F3EDE3] px-6">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-[#292B25]">
            Unable to load your order
          </h1>
          <p className="mt-3 text-sm text-red-600">{error}</p>
          <Link
            to="/orders"
            className="mt-6 inline-flex bg-[#66734A] px-7 py-3 text-sm text-white"
          >
            View My Orders
          </Link>
        </div>
      </main>
    );
  }

  const isPaid = selectedOrder.paymentStatus === "paid";
  const isCOD = selectedOrder.paymentMethod === "cod";

  return (
    <main className="min-h-screen bg-[#F3EDE3] px-6 py-16 sm:px-10">
      <div className="mx-auto max-w-3xl">
        <section className="border border-[#DED7CB] bg-white p-7 text-center sm:p-12">
          <div className="mx-auto grid size-20 place-items-center rounded-full bg-[#E4D9C8]">
            <CheckCircle2 size={42} className="text-[#66734A]" />
          </div>

          <p className="mt-7 text-xs font-semibold uppercase tracking-[0.25em] text-[#66734A]">
            NØRTH Orders
          </p>

          <h1 className="mt-3 text-3xl font-semibold text-[#292B25] sm:text-4xl">
            Order Placed Successfully!
          </h1>

          <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-[#77776F]">
            Thank you for shopping with NØRTH. Your order details are
            available below.
          </p>

          <div className="mt-9 border-y border-[#DED7CB] py-6">
            <p className="text-xs uppercase tracking-wider text-[#77776F]">
              Order Number
            </p>
            <p className="mt-2 text-xl font-semibold text-[#292B25]">
              {selectedOrder.orderNumber}
            </p>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-4 text-left sm:grid-cols-2">
            <div className="bg-[#F3EDE3] p-5">
              <p className="text-xs text-[#77776F]">Order Total</p>
              <p className="mt-2 text-xl font-semibold text-[#292B25]">
                ₹{selectedOrder.totalAmount?.toLocaleString("en-IN")}
              </p>
            </div>

            <div className="bg-[#F3EDE3] p-5">
              <p className="text-xs text-[#77776F]">Payment Method</p>
              <p className="mt-2 text-lg font-semibold text-[#292B25]">
                {isCOD ? "Cash on Delivery" : "Razorpay"}
              </p>
            </div>

            <div className="bg-[#F3EDE3] p-5">
              <p className="text-xs text-[#77776F]">Payment Status</p>
              <p className="mt-2 text-lg font-semibold text-[#292B25]">
                {isPaid ? "Paid" : "Pending"}
              </p>
            </div>

            <div className="bg-[#F3EDE3] p-5">
              <p className="text-xs text-[#77776F]">Order Status</p>
              <p className="mt-2 text-lg font-semibold capitalize text-[#292B25]">
                {selectedOrder.orderStatus}
              </p>
            </div>
          </div>

          <div className="mt-8 text-left">
            <div className="flex items-center gap-2">
              <Package size={19} className="text-[#66734A]" />
              <h2 className="font-semibold text-[#292B25]">
                Delivery Address
              </h2>
            </div>

            <div className="mt-4 bg-[#F3EDE3] p-5 text-sm leading-7 text-[#77776F]">
              <p className="font-semibold text-[#292B25]">
                {selectedOrder.shippingAddress?.fullName}
              </p>
              <p>{selectedOrder.shippingAddress?.phone}</p>
              <p>{selectedOrder.shippingAddress?.addressLine1}</p>
              {selectedOrder.shippingAddress?.addressLine2 && (
                <p>{selectedOrder.shippingAddress.addressLine2}</p>
              )}
              {selectedOrder.shippingAddress?.landmark && (
                <p>{selectedOrder.shippingAddress.landmark}</p>
              )}
              <p>
                {selectedOrder.shippingAddress?.city},{" "}
                {selectedOrder.shippingAddress?.state} -{" "}
                {selectedOrder.shippingAddress?.postalCode}
              </p>
              <p>{selectedOrder.shippingAddress?.country}</p>
            </div>
          </div>

          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to={`/orders`}
              className="inline-flex items-center justify-center gap-2 bg-[#66734A] px-7 py-4 text-sm font-medium text-white transition hover:bg-[#292B25]"
            >
              <ShoppingBag size={17} />
              View My Orders
            </Link>

            <Link
              to="/shop"
              className="inline-flex items-center justify-center border border-[#DED7CB] px-7 py-4 text-sm font-medium text-[#292B25] transition hover:bg-[#F3EDE3]"
            >
              Continue Shopping
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

export default OrderConfirmationPage;
