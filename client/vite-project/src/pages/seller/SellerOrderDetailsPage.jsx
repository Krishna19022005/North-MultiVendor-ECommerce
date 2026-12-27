
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Package,
  MapPin,
  User,
  Truck,
  LoaderCircle,
  Save,
  CalendarDays,
  Hash,
} from "lucide-react";

import {
  getSellerOrderDetails,
  updateSellerOrderStatus,
} from "../../features/seller/sellerOrderApi";

const statusStyles = {
  pending: "bg-amber-50 text-amber-700",
  confirmed: "bg-blue-50 text-blue-700",
  processing: "bg-indigo-50 text-indigo-700",
  shipped: "bg-purple-50 text-purple-700",
  delivered: "bg-green-50 text-green-700",
  cancelled: "bg-red-50 text-red-700",
};

const allowedStatuses = ["processing", "shipped", "delivered"];

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount || 0);
}

function formatDate(date) {
  if (!date) return "Not available";

  return new Date(date).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function SellerOrderDetailsPage() {
  const { orderId } = useParams();

  const [order, setOrder] = useState(null);
  const [customer, setCustomer] = useState(null);
  const [shippingAddress, setShippingAddress] = useState(null);

  const [status, setStatus] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadOrder = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getSellerOrderDetails(orderId);

        setOrder(response.sellerOrder);
        setCustomer(response.customer);
        setShippingAddress(response.shippingAddress);

        setStatus(response.sellerOrder.status);
        setTrackingNumber(
          response.sellerOrder.trackingNumber || ""
        );
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load order details."
        );
      } finally {
        setLoading(false);
      }
    };

    loadOrder();
  }, [orderId]);

  const handleStatusUpdate = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!allowedStatuses.includes(status)) {
      setError("Please select a valid order status.");
      return;
    }

    if (
      status === "shipped" &&
      !trackingNumber.trim()
    ) {
      setError("Please enter a tracking number before shipping.");
      return;
    }

    try {
      setSaving(true);

      const response = await updateSellerOrderStatus(
        orderId,
        {
          status,
          trackingNumber: trackingNumber.trim(),
        }
      );

      setOrder((current) => ({
        ...current,
        ...response.sellerOrder,
      }));

      setStatus(response.sellerOrder.status);

      setTrackingNumber(
        response.sellerOrder.trackingNumber || ""
      );

      setSuccess("Order status updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to update order status."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-72 items-center justify-center">
        <LoaderCircle
          size={32}
          className="animate-spin text-[#66734A]"
        />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="border border-[#DED7CB] bg-white p-8 text-center">
        <Package size={38} className="mx-auto text-[#99968D]" />

        <h2 className="mt-4 text-lg font-semibold text-[#292B25]">
          Order not found
        </h2>

        <p className="mt-2 text-sm text-[#77776F]">
          {error || "This order could not be found."}
        </p>

        <Link
          to="/seller/orders"
          className="mt-5 inline-flex items-center gap-2 text-sm text-[#66734A]"
        >
          <ArrowLeft size={16} />
          Back to Orders
        </Link>
      </div>
    );
  }

  const isCancelled = order.status === "cancelled";
  const isDelivered = order.status === "delivered";
  const canUpdate = !isCancelled && !isDelivered;

  const totalQuantity = order.items?.reduce(
    (total, item) => total + item.quantity,
    0
  ) || 0;

  const inputClass =
    "mt-2 w-full border border-[#DED7CB] bg-white px-4 py-3 text-sm text-[#292B25] outline-none focus:border-[#66734A]";

  return (
    <div className="mx-auto max-w-6xl pb-10">
      {/* Header */}
      <Link
        to="/seller/orders"
        className="mb-6 inline-flex items-center gap-2 text-sm text-[#77776F] hover:text-[#66734A]"
      >
        <ArrowLeft size={17} />
        Back to Orders
      </Link>

      <div className="mb-7 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#66734A]">
            Order Management
          </p>

          <h1 className="mt-2 text-3xl font-semibold text-[#292B25]">
            Order Details
          </h1>

          <p className="mt-2 text-sm text-[#77776F]">
            Review products, customer information and shipping.
          </p>
        </div>

        <span
          className={`rounded-full px-4 py-2 text-sm font-medium capitalize ${
            statusStyles[order.status] ||
            "bg-gray-100 text-gray-600"
          }`}
        >
          {order.status}
        </span>
      </div>

      {error && (
        <div className="mb-5 border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-5 border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* Order Summary */}
      <section className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="border border-[#DED7CB] bg-white p-5">
          <div className="flex items-center gap-2 text-[#77776F]">
            <Hash size={17} />
            <span className="text-xs">Order Number</span>
          </div>

          <p className="mt-3 break-all text-lg font-semibold text-[#292B25]">
            {order.orderNumber}
          </p>
        </div>

        <div className="border border-[#DED7CB] bg-white p-5">
          <div className="flex items-center gap-2 text-[#77776F]">
            <CalendarDays size={17} />
            <span className="text-xs">Order Date</span>
          </div>

          <p className="mt-3 text-lg font-semibold text-[#292B25]">
            {formatDate(order.createdAt)}
          </p>
        </div>

        <div className="border border-[#DED7CB] bg-white p-5">
          <div className="flex items-center gap-2 text-[#77776F]">
            <Package size={17} />
            <span className="text-xs">Total Items</span>
          </div>

          <p className="mt-3 text-lg font-semibold text-[#292B25]">
            {totalQuantity}
          </p>
        </div>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-3">
        {/* Left Column */}
        <div className="space-y-6 lg:col-span-2">
          {/* Products */}
          <section className="border border-[#DED7CB] bg-white p-5 sm:p-7">
            <h2 className="mb-6 text-lg font-semibold text-[#292B25]">
              Ordered Products
            </h2>

            <div className="space-y-5">
              {order.items?.map((item, index) => (
                <div
                  key={item.product || index}
                  className="flex flex-wrap items-center gap-4 border-b border-[#DED7CB] pb-5 last:border-0 last:pb-0"
                >
                  <div className="size-20 shrink-0 overflow-hidden border border-[#DED7CB] bg-[#F3EDE3]">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="size-full object-cover"
                      />
                    ) : (
                      <div className="flex size-full items-center justify-center text-[#99968D]">
                        <Package size={25} />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-medium text-[#292B25]">
                      {item.name}
                    </h3>

                    <p className="mt-1 text-sm text-[#77776F]">
                      Quantity: {item.quantity}
                    </p>

                    <p className="mt-1 text-sm text-[#77776F]">
                      Unit price: {formatCurrency(item.priceAtPurchase)}
                    </p>
                  </div>

                  <p className="font-semibold text-[#292B25]">
                    {formatCurrency(
                      item.priceAtPurchase * item.quantity
                    )}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Shipping Address */}
          <section className="border border-[#DED7CB] bg-white p-5 sm:p-7">
            <div className="mb-5 flex items-center gap-2">
              <MapPin size={19} className="text-[#66734A]" />
              <h2 className="text-lg font-semibold text-[#292B25]">
                Shipping Address
              </h2>
            </div>

            {shippingAddress && (
              <div className="space-y-2 text-sm text-[#77776F]">
                <p className="font-semibold text-[#292B25]">
                  {shippingAddress.fullName}
                </p>

                <p>{shippingAddress.phone}</p>

                <p>{shippingAddress.addressLine1}</p>

                {shippingAddress.addressLine2 && (
                  <p>{shippingAddress.addressLine2}</p>
                )}

                {shippingAddress.landmark && (
                  <p>Landmark: {shippingAddress.landmark}</p>
                )}

                <p>
                  {[
                    shippingAddress.city,
                    shippingAddress.state,
                    shippingAddress.postalCode,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </p>

                <p>{shippingAddress.country}</p>
              </div>
            )}
          </section>

          {/* Customer */}
          <section className="border border-[#DED7CB] bg-white p-5 sm:p-7">
            <div className="mb-5 flex items-center gap-2">
              <User size={19} className="text-[#66734A]" />
              <h2 className="text-lg font-semibold text-[#292B25]">
                Customer Information
              </h2>
            </div>

            <p className="text-sm font-medium text-[#292B25]">
              {customer?.name || "Customer"}
            </p>

            <p className="mt-2 text-xs text-[#77776F]">
              Customer phone and email are not included in the current
              seller order details response.
            </p>
          </section>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Order Amount */}
          <section className="border border-[#DED7CB] bg-white p-5">
            <h2 className="mb-5 text-lg font-semibold text-[#292B25]">
              Order Summary
            </h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-[#77776F]">
                  Items subtotal
                </span>

                <span className="font-medium text-[#292B25]">
                  {formatCurrency(order.subtotal)}
                </span>
              </div>

              <div className="flex justify-between gap-3">
                <span className="text-[#77776F]">
                  Shipping fee
                </span>

                <span className="font-medium text-[#292B25]">
                  {formatCurrency(order.shippingFee)}
                </span>
              </div>

              <div className="border-t border-[#DED7CB] pt-3">
                <div className="flex justify-between gap-3">
                  <span className="font-semibold text-[#292B25]">
                    Seller Order Total
                  </span>

                  <span className="text-lg font-semibold text-[#66734A]">
                    {formatCurrency(
                      Number(order.subtotal || 0) +
                      Number(order.shippingFee || 0)
                    )}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Tracking */}
          <section className="border border-[#DED7CB] bg-white p-5">
            <div className="mb-5 flex items-center gap-2">
              <Truck size={19} className="text-[#66734A]" />
              <h2 className="text-lg font-semibold text-[#292B25]">
                Shipping & Tracking
              </h2>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <p className="text-[#77776F]">
                  Tracking Number
                </p>

                <p className="mt-1 break-all font-medium text-[#292B25]">
                  {order.trackingNumber || "Not assigned"}
                </p>
              </div>

              {order.shippingProvider && (
                <div>
                  <p className="text-[#77776F]">
                    Shipping Provider
                  </p>

                  <p className="mt-1 text-[#292B25]">
                    {order.shippingProvider}
                  </p>
                </div>
              )}

              {order.trackingUrl && (
                <div>
                  <p className="text-[#77776F]">
                    Tracking Link
                  </p>

                  <a
                    href={order.trackingUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-block break-all text-[#66734A] underline"
                  >
                    Track Shipment
                  </a>
                </div>
              )}
            </div>
          </section>

          {/* Update Status */}
          <section className="border border-[#DED7CB] bg-white p-5">
            <h2 className="mb-5 text-lg font-semibold text-[#292B25]">
              Update Order Status
            </h2>

            {canUpdate ? (
              <form
                onSubmit={handleStatusUpdate}
                className="space-y-4"
              >
                <label className="block text-sm font-medium text-[#292B25]">
                  Order Status

                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className={inputClass}
                  >
                    {allowedStatuses.map((value) => (
                      <option key={value} value={value}>
                        {value.charAt(0).toUpperCase() + value.slice(1)}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block text-sm font-medium text-[#292B25]">
                  Tracking Number

                  <input
                    value={trackingNumber}
                    onChange={(e) =>
                      setTrackingNumber(e.target.value)
                    }
                    className={inputClass}
                    placeholder="Enter tracking number"
                  />
                </label>

                <p className="text-xs text-[#77776F]">
                  A tracking number is required when marking an order
                  as shipped.
                </p>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex w-full items-center justify-center gap-2 bg-[#66734A] px-4 py-3 text-sm font-medium text-white hover:bg-[#56623D] disabled:opacity-60"
                >
                  {saving ? (
                    <LoaderCircle
                      size={17}
                      className="animate-spin"
                    />
                  ) : (
                    <Save size={17} />
                  )}

                  {saving ? "Updating..." : "Update Status"}
                </button>
              </form>
            ) : (
              <p className="text-sm text-[#77776F]">
                {isDelivered
                  ? "This order has been delivered."
                  : "This order has been cancelled and cannot be updated."}
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default SellerOrderDetailsPage;
