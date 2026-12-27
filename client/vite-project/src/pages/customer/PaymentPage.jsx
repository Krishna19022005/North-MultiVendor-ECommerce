
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { CreditCard, ShieldCheck, AlertCircle } from "lucide-react";

import { fetchOrderById } from "../../features/orders/orderSlice";
import {
  createRazorpayOrder,
  verifyPayment,
} from "../../features/payments/paymentApi";

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
};

function PaymentPage() {
  const { orderId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [isPaying, setIsPaying] = useState(false);
  const [error, setError] = useState("");

  const { selectedOrder, isDetailsLoading } = useSelector(
    (state) => state.orders
  );

  useEffect(() => {
    if (orderId) {
      dispatch(fetchOrderById(orderId));
    }
  }, [dispatch, orderId]);

  const handlePayment = async () => {
    if (!selectedOrder || isPaying) return;

    setError("");
    setIsPaying(true);

    try {
      if (selectedOrder.paymentStatus === "paid") {
        navigate(`/order-confirmation/${orderId}`, {
          replace: true,
        });
        return;
      }

      if (selectedOrder.paymentMethod !== "razorpay") {
        throw new Error("This order does not use online payment.");
      }

      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {
        throw new Error("Unable to load the payment gateway. Please try again.");
      }

      const razorpayOrder = await createRazorpayOrder(orderId);

      const options = {
        key: razorpayOrder.keyId,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: "NØRTH",
        description: `Payment for ${selectedOrder.orderNumber}`,
        order_id: razorpayOrder.razorpayOrderId,

        theme: {
          color: "#66734A",
        },

        handler: async (response) => {
          try {
            await verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            navigate(`/order-confirmation/${orderId}`, {
              replace: true,
            });
          } catch (verificationError) {
            setError(
              verificationError.response?.data?.message ||
                "Payment verification failed. Please contact support before retrying."
            );
            setIsPaying(false);
          }
        },

        modal: {
          ondismiss: () => {
            setIsPaying(false);
          },
        },
      };

      const paymentWindow = new window.Razorpay(options);

      paymentWindow.on("payment.failed", (response) => {
        setError(
          response.error?.description ||
            "Payment failed. You can try again."
        );
        setIsPaying(false);
      });

      paymentWindow.open();

    } catch (paymentError) {
      setError(
        paymentError.response?.data?.message ||
          paymentError.message ||
          "Unable to start payment."
      );
      setIsPaying(false);
    }
  };

  if (isDetailsLoading || !selectedOrder) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#F3EDE3]">
        <div className="size-9 animate-spin rounded-full border-4 border-[#DED7CB] border-t-[#66734A]" />
      </main>
    );
  }

  if (selectedOrder.paymentStatus === "paid") {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#F3EDE3] px-6">
        <div className="max-w-md text-center">
          <ShieldCheck size={42} className="mx-auto text-[#66734A]" />
          <h1 className="mt-5 text-2xl font-semibold text-[#292B25]">
            Payment already completed
          </h1>
          <Link
            to={`/order-confirmation/${orderId}`}
            className="mt-6 inline-flex bg-[#66734A] px-7 py-3.5 text-sm font-medium text-white"
          >
            View Order
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-[#F3EDE3] px-6 py-12">
      <div className="w-full max-w-lg border border-[#DED7CB] bg-white p-7 sm:p-10">
        <div className="mx-auto grid size-16 place-items-center rounded-full bg-[#E4D9C8]">
          <CreditCard size={28} className="text-[#66734A]" />
        </div>

        <p className="mt-6 text-center text-xs font-semibold uppercase tracking-[0.25em] text-[#66734A]">
          Secure Checkout
        </p>

        <h1 className="mt-3 text-center text-3xl font-semibold text-[#292B25]">
          Complete Your Payment
        </h1>

        <p className="mt-3 text-center text-sm text-[#77776F]">
          Order number: {selectedOrder.orderNumber}
        </p>

        <div className="mt-8 border-y border-[#DED7CB] py-6">
          <div className="flex justify-between text-sm text-[#77776F]">
            <span>Subtotal</span>
            <span>
              ₹{selectedOrder.subtotal?.toLocaleString("en-IN")}
            </span>
          </div>

          <div className="mt-4 flex justify-between text-sm text-[#77776F]">
            <span>Shipping</span>
            <span>
              ₹{selectedOrder.shippingFee?.toLocaleString("en-IN")}
            </span>
          </div>

          <div className="mt-5 flex justify-between">
            <span className="font-semibold text-[#292B25]">
              Total Amount
            </span>
            <span className="text-xl font-semibold text-[#292B25]">
              ₹{selectedOrder.totalAmount?.toLocaleString("en-IN")}
            </span>
          </div>
        </div>

        {error && (
          <div
            className="mt-6 flex gap-3 border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            role="alert"
          >
            <AlertCircle size={18} className="shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <button
          type="button"
          onClick={handlePayment}
          disabled={isPaying || selectedOrder.orderStatus === "cancelled"}
          className="mt-7 w-full bg-[#66734A] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#292B25] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPaying ? "Processing..." : "Pay Now"}
        </button>

        <p className="mt-5 text-center text-xs text-[#77776F]">
          Your payment is processed securely through Razorpay.
        </p>
      </div>
    </main>
  );
}

export default PaymentPage;
