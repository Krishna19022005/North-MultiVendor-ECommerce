
import { useCallback, useEffect, useState } from "react";
import {
  ArrowDownToLine,
  ArrowUpRight,
  Banknote,
  Clock3,
  RefreshCw,
  Wallet,
  AlertCircle,
  CheckCircle2,
  XCircle,
} from "lucide-react";

import {
  getSellerEarnings,
  getMyPayouts,
  requestSellerPayout,
} from "../../features/seller/sellerPayoutApi";

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value || 0);

const formatDate = (date) => {
  if (!date) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
};

const statusStyles = {
  pending: "bg-amber-50 text-amber-700",
  processing: "bg-blue-50 text-blue-700",
  paid: "bg-green-50 text-green-700",
  failed: "bg-red-50 text-red-700",
};

const statusIcons = {
  pending: Clock3,
  processing: RefreshCw,
  paid: CheckCircle2,
  failed: XCircle,
};

const SellerPayoutsPage = () => {
  const [earnings, setEarnings] = useState(null);
  const [payouts, setPayouts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [requesting, setRequesting] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showConfirmation, setShowConfirmation] = useState(false);

  const fetchPayoutData = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      setError("");

      const [earningsResponse, payoutsResponse] = await Promise.all([
        getSellerEarnings(),
        getMyPayouts(),
      ]);

      setEarnings(earningsResponse.earnings || null);
      setPayouts(payoutsResponse.payouts || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load payout information. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchPayoutData();
  }, [fetchPayoutData]);

  const handleRequestPayout = async () => {
    try {
      setRequesting(true);
      setError("");
      setMessage("");
      setShowConfirmation(false);

      const response = await requestSellerPayout();

      setMessage(
        response.message || "Your payout request was submitted."
      );

      await fetchPayoutData(false);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to submit your payout request."
      );
    } finally {
      setRequesting(false);
    }
  };

  const availableNet = earnings?.availableNet || 0;

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#DED7CB] border-t-[#66734A]" />
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-1 text-sm text-[#77776F]">
            Seller Dashboard / Payouts
          </p>

          <h1 className="text-2xl font-semibold text-[#292B25]">
            Earnings & Payouts
          </h1>

          <p className="mt-1 text-sm text-[#77776F]">
            Track your earnings and manage payout requests.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchPayoutData(false)}
          disabled={refreshing || requesting}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#DED7CB] bg-white px-4 py-2.5 text-sm font-medium text-[#292B25] hover:bg-[#F3EDE3] disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Feedback */}
      {error && (
        <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {message && (
        <div className="flex items-start gap-3 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          <p>{message}</p>
        </div>
      )}

      {/* Earnings summary */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <EarningsCard
          title="Total Earnings"
          value={earnings?.totalEarnings}
          description="Gross earnings from delivered orders"
          icon={<Banknote size={20} />}
        />

        <EarningsCard
          title="Available for Payout"
          value={availableNet}
          description="After platform commission"
          icon={<Wallet size={20} />}
          highlight
        />

        <EarningsCard
          title="Pending Payout"
          value={earnings?.pendingPayout}
          description="Requests awaiting completion"
          icon={<Clock3 size={20} />}
        />

        <EarningsCard
          title="Total Paid Out"
          value={earnings?.totalPaidOut}
          description="Successfully paid to you"
          icon={<ArrowDownToLine size={20} />}
        />
      </section>

      {/* Payout request */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-xl border border-[#DED7CB] bg-white p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-[#F3EDE3] p-2.5 text-[#66734A]">
              <Wallet size={21} />
            </div>

            <div>
              <h2 className="font-semibold text-[#292B25]">
                Request a payout
              </h2>
              <p className="text-sm text-[#77776F]">
                Request your eligible earnings.
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-lg bg-[#F8F6F1] p-5">
            <p className="text-sm text-[#77776F]">
              Available payout amount
            </p>

            <p className="mt-2 text-3xl font-semibold text-[#292B25]">
              {formatCurrency(availableNet)}
            </p>

            <div className="mt-4 space-y-2 border-t border-[#DED7CB] pt-4 text-sm">
              <AmountRow
                label="Eligible gross earnings"
                value={earnings?.availableGross}
              />

              <AmountRow
                label={`Platform commission (${earnings?.commissionRate ?? 0}%)`}
                value={earnings?.commissionAmount}
                negative
              />

              <div className="flex justify-between border-t border-[#DED7CB] pt-3 font-semibold text-[#292B25]">
                <span>Net payout</span>
                <span>{formatCurrency(availableNet)}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowConfirmation(true)}
            disabled={availableNet <= 0 || requesting}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-[#66734A] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#56623D] disabled:cursor-not-allowed disabled:bg-[#A8AD9C]"
          >
            {requesting ? "Submitting..." : "Request payout"}
            <ArrowUpRight size={17} />
          </button>

          <p className="mt-3 text-xs leading-5 text-[#77776F]">
            A payout request includes all currently eligible delivered
            orders. Once submitted, those orders cannot be requested again
            while the payout is pending, processing, or paid.
          </p>
        </div>

        {/* Commission details */}
        <div className="rounded-xl border border-[#DED7CB] bg-white p-5 sm:p-6">
          <h2 className="font-semibold text-[#292B25]">
            Earnings breakdown
          </h2>

          <p className="mt-1 text-sm text-[#77776F]">
            How your available payout is calculated.
          </p>

          <div className="mt-6 space-y-5">
            <BreakdownItem
              number="01"
              title="Order delivered"
              description="An order becomes eligible after its seller order is marked delivered and payment is paid."
            />

            <BreakdownItem
              number="02"
              title="Commission deducted"
              description="The platform commission is deducted from eligible gross earnings."
            />

            <BreakdownItem
              number="03"
              title="Payout requested"
              description="The remaining net amount is submitted for admin processing."
            />

            <BreakdownItem
              number="04"
              title="Payout completed"
              description="The payout is marked paid after the admin records its transaction reference."
              last
            />
          </div>
        </div>
      </section>

      {/* Payout history */}
      <section className="overflow-hidden rounded-xl border border-[#DED7CB] bg-white">
        <div className="flex flex-col justify-between gap-2 border-b border-[#DED7CB] p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-[#292B25]">
              Payout history
            </h2>
            <p className="mt-1 text-sm text-[#77776F]">
              Your previous payout requests and their status.
            </p>
          </div>

          <span className="text-sm text-[#77776F]">
            {payouts.length} request{payouts.length === 1 ? "" : "s"}
          </span>
        </div>

        {payouts.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <Banknote
              size={34}
              className="mx-auto mb-3 text-[#A7A397]"
            />

            <h3 className="font-medium text-[#292B25]">
              No payout history yet
            </h3>

            <p className="mt-1 text-sm text-[#77776F]">
              Your payout requests will appear here.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[750px] text-left">
                <thead className="bg-[#F8F6F1] text-xs uppercase tracking-wide text-[#77776F]">
                  <tr>
                    <th className="px-5 py-4 font-medium">Payout ID</th>
                    <th className="px-5 py-4 font-medium">Date</th>
                    <th className="px-5 py-4 font-medium">Gross</th>
                    <th className="px-5 py-4 font-medium">Commission</th>
                    <th className="px-5 py-4 font-medium">Net amount</th>
                    <th className="px-5 py-4 font-medium">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#EAE5DC]">
                  {payouts.map((payout) => (
                    <tr key={payout._id}>
                      <td className="px-5 py-4">
                        <p className="font-medium text-[#292B25]">
                          {payout.payoutNumber}
                        </p>
                        <p className="mt-1 text-xs text-[#77776F]">
                          {payout.orders?.length || 0} orders
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm text-[#77776F]">
                        {formatDate(payout.createdAt)}
                      </td>

                      <td className="px-5 py-4 text-sm text-[#292B25]">
                        {formatCurrency(payout.grossAmount)}
                      </td>

                      <td className="px-5 py-4 text-sm text-[#77776F]">
                        {formatCurrency(payout.commissionAmount)}
                      </td>

                      <td className="px-5 py-4 text-sm font-semibold text-[#292B25]">
                        {formatCurrency(payout.netAmount)}
                      </td>

                      <td className="px-5 py-4">
                        <PayoutStatus status={payout.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile history cards */}
            <div className="space-y-3 p-4 md:hidden">
              {payouts.map((payout) => (
                <div
                  key={payout._id}
                  className="rounded-lg border border-[#EAE5DC] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-[#292B25]">
                        {payout.payoutNumber}
                      </p>
                      <p className="mt-1 text-xs text-[#77776F]">
                        {formatDate(payout.createdAt)}
                      </p>
                    </div>

                    <PayoutStatus status={payout.status} />
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#EAE5DC] pt-3">
                    <div>
                      <p className="text-xs text-[#77776F]">Gross</p>
                      <p className="mt-1 text-sm font-medium text-[#292B25]">
                        {formatCurrency(payout.grossAmount)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-[#77776F]">Commission</p>
                      <p className="mt-1 text-sm text-[#77776F]">
                        {formatCurrency(payout.commissionAmount)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-[#77776F]">Net amount</p>
                      <p className="mt-1 text-sm font-semibold text-[#292B25]">
                        {formatCurrency(payout.netAmount)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-[#77776F]">Orders</p>
                      <p className="mt-1 text-sm font-medium text-[#292B25]">
                        {payout.orders?.length || 0}
                      </p>
                    </div>
                  </div>

                  {payout.transactionReference && (
                    <p className="mt-3 break-all border-t border-[#EAE5DC] pt-3 text-xs text-[#77776F]">
                      Transaction reference: {payout.transactionReference}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      {/* Confirmation dialog */}
      {showConfirmation && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setShowConfirmation(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="payout-confirmation-title"
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-[#F3EDE3] text-[#66734A]">
              <Wallet size={21} />
            </div>

            <h2
              id="payout-confirmation-title"
              className="text-lg font-semibold text-[#292B25]"
            >
              Confirm payout request
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#77776F]">
              You are requesting a payout of{" "}
              <strong className="text-[#292B25]">
                {formatCurrency(availableNet)}
              </strong>
              . All currently eligible delivered orders will be included.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowConfirmation(false)}
                className="rounded-lg border border-[#DED7CB] px-4 py-2.5 text-sm font-medium text-[#292B25] hover:bg-[#F8F6F1]"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleRequestPayout}
                disabled={requesting}
                className="rounded-lg bg-[#66734A] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#56623D] disabled:opacity-60"
              >
                {requesting ? "Submitting..." : "Confirm request"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const EarningsCard = ({
  title,
  value,
  description,
  icon,
  highlight,
}) => (
  <div
    className={`rounded-xl border p-5 ${
      highlight
        ? "border-[#66734A]/40 bg-[#F8F9F5]"
        : "border-[#DED7CB] bg-white"
    }`}
  >
    <div className="flex items-center justify-between">
      <p className="text-sm text-[#77776F]">{title}</p>

      <div className="rounded-lg bg-[#F3EDE3] p-2 text-[#66734A]">
        {icon}
      </div>
    </div>

    <p className="mt-3 text-2xl font-semibold text-[#292B25]">
      {formatCurrency(value)}
    </p>

    <p className="mt-1 text-xs text-[#77776F]">{description}</p>
  </div>
);

const AmountRow = ({ label, value, negative }) => (
  <div className="flex justify-between gap-3 text-[#77776F]">
    <span>{label}</span>
    <span className={negative ? "text-red-600" : "text-[#292B25]"}>
      {negative ? "− " : ""}
      {formatCurrency(value)}
    </span>
  </div>
);

const BreakdownItem = ({ number, title, description, last }) => (
  <div className="flex gap-3">
    <div className="flex flex-col items-center">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F3EDE3] text-xs font-semibold text-[#66734A]">
        {number}
      </div>

      {!last && <div className="mt-1 min-h-7 w-px flex-1 bg-[#DED7CB]" />}
    </div>

    <div className="pb-5">
      <h3 className="text-sm font-medium text-[#292B25]">{title}</h3>
      <p className="mt-1 text-xs leading-5 text-[#77776F]">
        {description}
      </p>
    </div>
  </div>
);

const PayoutStatus = ({ status }) => {
  const Icon = statusIcons[status] || Clock3;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
        statusStyles[status] || "bg-gray-100 text-gray-700"
      }`}
    >
      <Icon size={13} />
      {status?.charAt(0).toUpperCase() + status?.slice(1)}
    </span>
  );
};

export default SellerPayoutsPage;
