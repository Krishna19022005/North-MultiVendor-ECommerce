
import { useCallback, useEffect, useState } from "react";
import {
  Search,
  Wallet,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  CreditCard,
  Store,
  User,
  CalendarDays,
  Receipt,
  Filter
} from "lucide-react";

import {
  getAdminPayouts,
  getAdminPayoutStats,
  getAdminPayoutDetails,
  processAdminPayout
} from "../../features/admin/adminPayoutApi";

const initialStats = {
  pending: { count: 0, amount: 0 },
  processing: { count: 0, amount: 0 },
  paid: { count: 0, amount: 0 },
  failed: { count: 0, amount: 0 }
};

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(amount || 0);

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

function StatusBadge({ status }) {
  const styles = {
    pending: "bg-amber-50 text-amber-700",
    processing: "bg-blue-50 text-blue-700",
    paid: "bg-green-50 text-green-700",
    failed: "bg-red-50 text-red-700"
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-medium ${
        styles[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      {status?.charAt(0).toUpperCase() + status?.slice(1)}
    </span>
  );
}

function StatCard({ title, value, amount, icon: Icon, tone }) {
  const tones = {
    amber: "bg-amber-50 text-amber-700",
    blue: "bg-blue-50 text-blue-700",
    green: "bg-green-50 text-green-700",
    red: "bg-red-50 text-red-700"
  };

  return (
    <div className="rounded-2xl border border-[#DED7CB] bg-white p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-[#77776F]">{title}</p>
          <h3 className="mt-2 text-2xl font-semibold text-[#292B25]">
            {value}
          </h3>
          <p className="mt-1 text-xs text-[#77776F]">
            {formatCurrency(amount)}
          </p>
        </div>

        <div className={`rounded-xl p-3 ${tones[tone]}`}>
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

function Detail({ label, value, icon: Icon }) {
  return (
    <div className="rounded-xl bg-[#F8F6F2] p-3">
      <div className="flex items-center gap-2 text-xs text-[#77776F]">
        {Icon && <Icon size={14} />}
        {label}
      </div>
      <p className="mt-2 break-words text-sm font-medium text-[#292B25]">
        {value || "—"}
      </p>
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-[#DED7CB] bg-white px-6 py-4">
          <h2 className="text-lg font-semibold text-[#292B25]">
            {title}
          </h2>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-[#77776F] hover:bg-[#F3EDE3]"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

function PayoutDetailsModal({
  payout,
  onClose,
  onProcess
}) {
  if (!payout) return null;

  const canProcess = ["pending", "processing"].includes(payout.status);

  return (
    <Modal title="Payout details" onClose={onClose}>
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div>
          <p className="text-xs text-[#77776F]">Payout number</p>
          <h3 className="mt-1 text-lg font-semibold text-[#292B25]">
            {payout.payoutNumber}
          </h3>
          <p className="mt-1 text-xs text-[#77776F]">
            Requested {formatDate(payout.createdAt)}
          </p>
        </div>

        <StatusBadge status={payout.status} />
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <Detail
          label="Seller"
          value={payout.seller?.name}
          icon={User}
        />

        <Detail
          label="Seller email"
          value={payout.seller?.email}
        />

        <Detail
          label="Store"
          value={payout.store?.name}
          icon={Store}
        />

        <Detail
          label="Payment method"
          value={payout.paymentMethod?.replaceAll("_", " ")}
          icon={CreditCard}
        />

        <Detail
          label="Gross amount"
          value={formatCurrency(payout.grossAmount)}
        />

        <Detail
          label="Commission"
          value={formatCurrency(payout.commissionAmount)}
        />

        <Detail
          label="Net payout"
          value={formatCurrency(payout.netAmount)}
        />

        <Detail
          label="Processed date"
          value={formatDate(payout.processedAt)}
          icon={CalendarDays}
        />

        <Detail
          label="Transaction reference"
          value={payout.transactionReference}
        />
      </div>

      <div className="mt-6">
        <div className="mb-3 flex items-center gap-2">
          <Receipt size={17} className="text-[#66734A]" />
          <h3 className="font-semibold text-[#292B25]">
            Included orders ({payout.orders?.length || 0})
          </h3>
        </div>

        {payout.orders?.length ? (
          <div className="space-y-2">
            {payout.orders.map((order) => (
              <div
                key={order._id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#DED7CB] p-3"
              >
                <div>
                  <p className="text-sm font-medium text-[#292B25]">
                    {order.orderNumber || order._id}
                  </p>
                  <p className="mt-1 text-xs text-[#77776F]">
                    {formatDate(order.createdAt)}
                  </p>
                </div>

                <p className="text-sm font-medium text-[#292B25]">
                  {formatCurrency(order.totalAmount)}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-xl bg-[#F8F6F2] p-4 text-sm text-[#77776F]">
            No order details available.
          </p>
        )}
      </div>

      {canProcess && (
        <button
          onClick={() => onProcess(payout)}
          className="mt-6 w-full rounded-xl bg-[#66734A] px-4 py-3 text-sm font-medium text-white hover:bg-[#56623D]"
        >
          Process payout
        </button>
      )}
    </Modal>
  );
}

function ProcessPayoutModal({
  payout,
  onClose,
  onSubmit,
  loading
}) {
  const [status, setStatus] = useState(
    payout.status === "pending" ? "processing" : "paid"
  );

  const [transactionReference, setTransactionReference] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();

    if (
      status === "paid" &&
      !transactionReference.trim()
    ) {
      setError("Transaction reference is required.");
      return;
    }

    setError("");
    onSubmit(status, transactionReference.trim());
  };

  return (
    <Modal title="Process payout" onClose={onClose}>
      <div className="rounded-xl bg-[#F3EDE3] p-4">
        <p className="text-xs text-[#77776F]">Payout</p>
        <p className="mt-1 font-semibold text-[#292B25]">
          {payout.payoutNumber}
        </p>

        <p className="mt-3 text-xs text-[#77776F]">Net amount</p>
        <p className="mt-1 text-2xl font-semibold text-[#292B25]">
          {formatCurrency(payout.netAmount)}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-5">
        <div>
          <label className="mb-2 block text-sm font-medium text-[#292B25]">
            Update payout status
          </label>

          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setError("");
            }}
            className="w-full rounded-xl border border-[#DED7CB] px-4 py-3 text-sm outline-none focus:border-[#66734A]"
          >
            {payout.status === "pending" && (
              <>
                <option value="processing">Move to processing</option>
                <option value="failed">Reject / mark failed</option>
              </>
            )}

            {payout.status === "processing" && (
              <>
                <option value="paid">Mark as paid</option>
                <option value="failed">Reject / mark failed</option>
              </>
            )}
          </select>
        </div>

        {status === "paid" && (
          <div>
            <label className="mb-2 block text-sm font-medium text-[#292B25]">
              Transaction reference *
            </label>

            <input
              value={transactionReference}
              onChange={(event) => {
                setTransactionReference(event.target.value);
                setError("");
              }}
              placeholder="Enter bank transaction reference"
              className="w-full rounded-xl border border-[#DED7CB] px-4 py-3 text-sm outline-none focus:border-[#66734A]"
            />
          </div>
        )}

        {status === "failed" && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
            This will mark the payout as failed. The seller's payout request
            will not be counted as paid.
          </div>
        )}

        {error && (
          <p className="text-sm text-red-600">{error}</p>
        )}

        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-[#DED7CB] px-4 py-3 text-sm font-medium text-[#292B25]"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            className="flex-1 rounded-xl bg-[#66734A] px-4 py-3 text-sm font-medium text-white hover:bg-[#56623D] disabled:opacity-60"
          >
            {loading ? "Updating..." : "Confirm"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function AdminPayoutsPage() {
  const [payouts, setPayouts] = useState([]);
  const [stats, setStats] = useState(initialStats);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    limit: 10
  });

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [sellerId, setSellerId] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);

  const [selectedPayout, setSelectedPayout] = useState(null);
  const [processingPayout, setProcessingPayout] = useState(null);

  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadStats = useCallback(async () => {
    const response = await getAdminPayoutStats();
    setStats(response.payoutStats || initialStats);
  }, []);

  const loadPayouts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getAdminPayouts({
        page,
        limit: 10,
        search: search.trim(),
        status,
        sellerId: sellerId.trim(),
        from,
        to
      });

      setPayouts(response.payouts || []);
      setPagination(
        response.pagination || {
          currentPage: 1,
          totalPages: 1,
          limit: 10
        }
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load payouts."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, status, sellerId, from, to]);

  useEffect(() => {
    loadStats().catch((err) => {
      setError(
        err.response?.data?.message ||
          "Failed to load payout statistics."
      );
    });
  }, [loadStats]);

  useEffect(() => {
    loadPayouts();
  }, [loadPayouts]);

  const handleFilterChange = (setter) => (event) => {
    setter(event.target.value);
    setPage(1);
  };

  const openDetails = async (payout) => {
    setError("");

    try {
      const response = await getAdminPayoutDetails(payout._id);
      setSelectedPayout(response.payout);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load payout details."
      );
    }
  };

  const openProcessModal = (payout) => {
    setSelectedPayout(null);
    setProcessingPayout(payout);
  };

  const handleProcess = async (nextStatus, transactionReference) => {
    if (!processingPayout) return;

    setProcessing(true);
    setError("");
    setNotice("");

    try {
      await processAdminPayout(
        processingPayout._id,
        nextStatus,
        transactionReference
      );

      setProcessingPayout(null);

      setNotice(
        nextStatus === "paid"
          ? "Payout marked as paid successfully."
          : nextStatus === "failed"
            ? "Payout marked as failed."
            : "Payout moved to processing."
      );

      await Promise.all([loadPayouts(), loadStats()]);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update payout."
      );
    } finally {
      setProcessing(false);
    }
  };

  const changePage = (nextPage) => {
    if (
      nextPage >= 1 &&
      nextPage <= (pagination.totalPages || 1)
    ) {
      setPage(nextPage);
    }
  };

  const clearFilters = () => {
    setSearch("");
    setStatus("all");
    setSellerId("");
    setFrom("");
    setTo("");
    setPage(1);
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold text-[#292B25]">
            Payout Management
          </h1>
          <p className="mt-1 text-sm text-[#77776F]">
            Review seller payout requests and manage payment processing.
          </p>
        </div>

        <button
          onClick={() => {
            loadPayouts();
            loadStats();
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DED7CB] bg-white px-4 py-3 text-sm font-medium text-[#292B25] hover:bg-[#F3EDE3]"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Feedback */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {notice && (
        <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {notice}
        </div>
      )}

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Pending payouts"
          value={stats.pending.count}
          amount={stats.pending.amount}
          icon={Clock}
          tone="amber"
        />

        <StatCard
          title="Processing payouts"
          value={stats.processing.count}
          amount={stats.processing.amount}
          icon={Wallet}
          tone="blue"
        />

        <StatCard
          title="Paid payouts"
          value={stats.paid.count}
          amount={stats.paid.amount}
          icon={CheckCircle}
          tone="green"
        />

        <StatCard
          title="Failed payouts"
          value={stats.failed.count}
          amount={stats.failed.amount}
          icon={XCircle}
          tone="red"
        />
      </div>

      {/* Summary */}
      <div className="rounded-2xl border border-[#DED7CB] bg-white p-5">
        <p className="text-sm text-[#77776F]">
          Total payout requests
        </p>

        <div className="mt-2 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <h2 className="text-2xl font-semibold text-[#292B25]">
            {stats.pending.count +
              stats.processing.count +
              stats.paid.count +
              stats.failed.count}
          </h2>

          <div>
            <p className="text-xs text-[#77776F]">
              Total requested amount
            </p>
            <p className="mt-1 text-lg font-semibold text-[#66734A]">
              {formatCurrency(
                stats.pending.amount +
                  stats.processing.amount +
                  stats.paid.amount +
                  stats.failed.amount
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-[#DED7CB] bg-white p-5">
        <div className="mb-4 flex items-center gap-2">
          <Filter size={18} className="text-[#66734A]" />
          <h2 className="font-semibold text-[#292B25]">
            Search and filters
          </h2>
        </div>

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#77776F]"
            />

            <input
              value={search}
              onChange={handleFilterChange(setSearch)}
              placeholder="Search payout, seller or transaction"
              className="w-full rounded-xl border border-[#DED7CB] py-3 pl-10 pr-3 text-sm outline-none focus:border-[#66734A]"
            />
          </div>

          <select
            value={status}
            onChange={handleFilterChange(setStatus)}
            className="rounded-xl border border-[#DED7CB] px-3 py-3 text-sm outline-none focus:border-[#66734A]"
          >
            <option value="all">All payout statuses</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="paid">Paid</option>
            <option value="failed">Failed</option>
          </select>

          <input
            value={sellerId}
            onChange={handleFilterChange(setSellerId)}
            placeholder="Filter by seller ID"
            className="rounded-xl border border-[#DED7CB] px-3 py-3 text-sm outline-none focus:border-[#66734A]"
          />

          <div>
            <label className="mb-1 block text-xs text-[#77776F]">
              From date
            </label>
            <input
              type="date"
              value={from}
              onChange={handleFilterChange(setFrom)}
              className="w-full rounded-xl border border-[#DED7CB] px-3 py-3 text-sm outline-none focus:border-[#66734A]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-[#77776F]">
              To date
            </label>
            <input
              type="date"
              value={to}
              onChange={handleFilterChange(setTo)}
              className="w-full rounded-xl border border-[#DED7CB] px-3 py-3 text-sm outline-none focus:border-[#66734A]"
            />
          </div>

          <button
            onClick={clearFilters}
            className="rounded-xl border border-[#DED7CB] px-4 py-3 text-sm font-medium text-[#77776F] hover:bg-[#F3EDE3]"
          >
            Clear filters
          </button>
        </div>
      </div>

      {/* Payout table */}
      <div className="overflow-hidden rounded-2xl border border-[#DED7CB] bg-white">
        <div className="flex items-center justify-between border-b border-[#DED7CB] px-5 py-4">
          <div>
            <h2 className="font-semibold text-[#292B25]">
              Payout requests
            </h2>
            <p className="mt-1 text-xs text-[#77776F]">
              {pagination.totalPayouts ?? payouts.length} payouts found
            </p>
          </div>

          <Wallet size={21} className="text-[#66734A]" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead className="bg-[#F8F6F2] text-xs uppercase text-[#77776F]">
              <tr>
                <th className="px-5 py-4 font-medium">Payout</th>
                <th className="px-5 py-4 font-medium">Seller / Store</th>
                <th className="px-5 py-4 font-medium">Gross amount</th>
                <th className="px-5 py-4 font-medium">Commission</th>
                <th className="px-5 py-4 font-medium">Net amount</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 font-medium">Date</th>
                <th className="px-5 py-4 text-right font-medium">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#DED7CB]">
              {loading ? (
                <tr>
                  <td colSpan="8" className="px-5 py-14 text-center text-sm text-[#77776F]">
                    Loading payouts...
                  </td>
                </tr>
              ) : payouts.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-5 py-14 text-center">
                    <Wallet
                      size={30}
                      className="mx-auto text-[#B5AD9F]"
                    />
                    <p className="mt-3 text-sm font-medium text-[#292B25]">
                      No payout requests found
                    </p>
                    <p className="mt-1 text-xs text-[#77776F]">
                      Try changing your search or filters.
                    </p>
                  </td>
                </tr>
              ) : (
                payouts.map((payout) => (
                  <tr key={payout._id} className="hover:bg-[#FCFBF9]">
                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-[#292B25]">
                        {payout.payoutNumber}
                      </p>
                      <p className="mt-1 text-xs text-[#77776F]">
                        {payout.orders?.length || 0} orders
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-[#292B25]">
                        {payout.seller?.name || "—"}
                      </p>
                      <p className="mt-1 text-xs text-[#77776F]">
                        {payout.store?.name || "—"}
                      </p>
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
                      <StatusBadge status={payout.status} />
                    </td>

                    <td className="px-5 py-4 text-sm text-[#77776F]">
                      {formatDate(payout.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openDetails(payout)}
                          title="View details"
                          className="rounded-lg border border-[#DED7CB] p-2 text-[#66734A] hover:bg-[#F3EDE3]"
                        >
                          <Eye size={17} />
                        </button>

                        {["pending", "processing"].includes(payout.status) && (
                          <button
                            onClick={() => openProcessModal(payout)}
                            title="Process payout"
                            className="rounded-lg border border-[#DED7CB] p-2 text-[#292B25] hover:bg-[#F3EDE3]"
                          >
                            <ArrowRight size={17} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-3 border-t border-[#DED7CB] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-[#77776F]">
            Page {pagination.currentPage || 1} of {pagination.totalPages || 1}
          </p>

          <div className="flex items-center gap-2">
            <button
              onClick={() => changePage(page - 1)}
              disabled={page <= 1 || loading}
              className="rounded-lg border border-[#DED7CB] p-2 text-[#292B25] disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              onClick={() => changePage(page + 1)}
              disabled={page >= pagination.totalPages || loading}
              className="rounded-lg border border-[#DED7CB] p-2 text-[#292B25] disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Modals */}
      {selectedPayout && (
        <PayoutDetailsModal
          payout={selectedPayout}
          onClose={() => setSelectedPayout(null)}
          onProcess={openProcessModal}
        />
      )}

      {processingPayout && (
        <ProcessPayoutModal
          payout={processingPayout}
          onClose={() => setProcessingPayout(null)}
          onSubmit={handleProcess}
          loading={processing}
        />
      )}
    </div>
  );
}
