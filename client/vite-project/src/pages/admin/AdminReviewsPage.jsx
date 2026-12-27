
import { useCallback, useEffect, useState } from "react";
import {
  Search,
  Star,
  MessageSquare,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
  Eye,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Filter,
  X,
  ShieldCheck,
  Package
} from "lucide-react";

import {
  getAdminReviews,
  getAdminReviewStats,
  getAdminReviewDetails,
  updateAdminReviewStatus,
  deleteAdminReview
} from "../../features/admin/adminReviewApi";

const initialStats = {
  totalReviews: 0,
  pending: 0,
  approved: 0,
  rejected: 0,
  averageRating: 0,
  ratingDistribution: {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0
  }
};

function formatDate(date) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function StatCard({ title, value, description, icon: Icon, tone }) {
  const tones = {
    olive: "bg-[#F3EDE3] text-[#66734A]",
    amber: "bg-amber-50 text-amber-700",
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
            {description}
          </p>
        </div>

        <div className={`rounded-xl p-3 ${tones[tone]}`}>
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    pending: "bg-amber-50 text-amber-700",
    approved: "bg-green-50 text-green-700",
    rejected: "bg-red-50 text-red-700"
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

function Stars({ rating }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((number) => (
        <Star
          key={number}
          size={15}
          fill={number <= rating ? "#D69E36" : "none"}
          color={number <= rating ? "#D69E36" : "#C9C3B8"}
        />
      ))}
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

function ReviewDetailsModal({ review, onClose, onStatusChange }) {
  if (!review) return null;

  const productImage = review.product?.images?.[0]?.url;

  return (
    <Modal title="Review details" onClose={onClose}>
      <div className="flex gap-4">
        {productImage ? (
          <img
            src={productImage}
            alt={review.product?.name || "Product"}
            className="h-20 w-20 rounded-xl border border-[#DED7CB] object-cover"
          />
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-[#F3EDE3] text-[#66734A]">
            <Package size={27} />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <p className="text-xs text-[#77776F]">Product</p>
          <h3 className="mt-1 font-semibold text-[#292B25]">
            {review.product?.name || "Product unavailable"}
          </h3>
          <p className="mt-1 text-sm text-[#77776F]">
            {review.product?.brand || ""}
          </p>
          <div className="mt-2">
            <StatusBadge status={review.status} />
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-[#F8F6F2] p-3">
          <p className="text-xs text-[#77776F]">Customer</p>
          <p className="mt-1 text-sm font-medium text-[#292B25]">
            {review.user?.name || "—"}
          </p>
        </div>

        <div className="rounded-xl bg-[#F8F6F2] p-3">
          <p className="text-xs text-[#77776F]">Customer email</p>
          <p className="mt-1 break-all text-sm font-medium text-[#292B25]">
            {review.user?.email || "—"}
          </p>
        </div>

        <div className="rounded-xl bg-[#F8F6F2] p-3">
          <p className="text-xs text-[#77776F]">Order number</p>
          <p className="mt-1 text-sm font-medium text-[#292B25]">
            {review.order?.orderNumber || "—"}
          </p>
        </div>

        <div className="rounded-xl bg-[#F8F6F2] p-3">
          <p className="text-xs text-[#77776F]">Submitted</p>
          <p className="mt-1 text-sm font-medium text-[#292B25]">
            {formatDate(review.createdAt)}
          </p>
        </div>
      </div>

      <div className="mt-6">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-semibold text-[#292B25]">
            Customer review
          </h3>
          <Stars rating={review.rating} />
        </div>

        <h4 className="mt-4 font-medium text-[#292B25]">
          {review.title || "No review title"}
        </h4>

        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#77776F]">
          {review.comment}
        </p>

        <div className="mt-4 flex items-center gap-2 text-xs text-[#66734A]">
          {review.isVerifiedPurchase ? (
            <>
              <ShieldCheck size={15} />
              Verified purchase
            </>
          ) : (
            "Not marked as verified purchase"
          )}
        </div>
      </div>

      {review.status !== "approved" && (
        <button
          onClick={() => onStatusChange("approved")}
          className="mt-6 w-full rounded-xl bg-[#66734A] px-4 py-3 text-sm font-medium text-white hover:bg-[#56623D]"
        >
          Approve review
        </button>
      )}

      {review.status !== "rejected" && (
        <button
          onClick={() => onStatusChange("rejected")}
          className="mt-3 w-full rounded-xl border border-red-200 px-4 py-3 text-sm font-medium text-red-700 hover:bg-red-50"
        >
          Reject review
        </button>
      )}
    </Modal>
  );
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState(initialStats);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    limit: 10
  });

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [rating, setRating] = useState("all");
  const [verified, setVerified] = useState("all");
  const [page, setPage] = useState(1);

  const [selectedReview, setSelectedReview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadStats = useCallback(async () => {
    const response = await getAdminReviewStats();
    setStats(response.stats || initialStats);
  }, []);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getAdminReviews({
        page,
        limit: 10,
        search: search.trim(),
        status,
        rating,
        verified
      });

      setReviews(response.reviews || []);
      setPagination(
        response.pagination || {
          currentPage: 1,
          totalPages: 1,
          limit: 10
        }
      );
      setPagination((previous) => ({
        ...previous,
        totalReviews: response.totalReviews || 0
      }));
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load reviews."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, status, rating, verified]);

  useEffect(() => {
    loadStats().catch((err) => {
      setError(
        err.response?.data?.message ||
          "Failed to load review statistics."
      );
    });
  }, [loadStats]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const handleFilterChange = (setter) => (event) => {
    setter(event.target.value);
    setPage(1);
  };

  const openDetails = async (review) => {
    setError("");

    try {
      const response = await getAdminReviewDetails(review._id);
      setSelectedReview(response.review);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load review details."
      );
    }
  };

  const handleStatusChange = async (nextStatus) => {
    if (!selectedReview) return;

    setError("");
    setNotice("");

    try {
      await updateAdminReviewStatus(selectedReview._id, nextStatus);

      setSelectedReview(null);
      setNotice(`Review ${nextStatus} successfully.`);

      await Promise.all([loadReviews(), loadStats()]);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update review."
      );
    }
  };

  const handleDelete = async (review) => {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this review?"
    );

    if (!confirmed) return;

    setError("");
    setNotice("");

    try {
      await deleteAdminReview(review._id);

      if (selectedReview?._id === review._id) {
        setSelectedReview(null);
      }

      setNotice("Review deleted successfully.");

      await Promise.all([loadReviews(), loadStats()]);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to delete review."
      );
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
    setRating("all");
    setVerified("all");
    setPage(1);
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold text-[#292B25]">
            Reviews & Ratings
          </h1>
          <p className="mt-1 text-sm text-[#77776F]">
            Moderate customer feedback and manage product reviews.
          </p>
        </div>

        <button
          onClick={() => {
            loadReviews();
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
          title="Total reviews"
          value={stats.totalReviews}
          description="All submitted reviews"
          icon={MessageSquare}
          tone="olive"
        />

        <StatCard
          title="Pending reviews"
          value={stats.pending}
          description="Awaiting moderation"
          icon={Clock}
          tone="amber"
        />

        <StatCard
          title="Approved reviews"
          value={stats.approved}
          description="Visible to customers"
          icon={CheckCircle}
          tone="green"
        />

        <StatCard
          title="Rejected reviews"
          value={stats.rejected}
          description="Not publicly displayed"
          icon={XCircle}
          tone="red"
        />
      </div>

      {/* Rating summary */}
      <div className="grid gap-5 rounded-2xl border border-[#DED7CB] bg-white p-5 lg:grid-cols-2">
        <div>
          <p className="text-sm text-[#77776F]">
            Average approved rating
          </p>

          <div className="mt-3 flex items-center gap-3">
            <span className="text-4xl font-semibold text-[#292B25]">
              {Number(stats.averageRating || 0).toFixed(1)}
            </span>
            <div>
              <Stars rating={Math.round(stats.averageRating || 0)} />
              <p className="mt-1 text-xs text-[#77776F]">
                Based on {stats.approved} approved reviews
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = stats.ratingDistribution?.[star] || 0;
            const percentage = stats.approved
              ? (count / stats.approved) * 100
              : 0;

            return (
              <div key={star} className="flex items-center gap-3">
                <span className="w-8 text-xs text-[#77776F]">
                  {star} star
                </span>

                <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#F0ECE5]">
                  <div
                    className="h-full rounded-full bg-[#D69E36]"
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                <span className="w-8 text-right text-xs text-[#77776F]">
                  {count}
                </span>
              </div>
            );
          })}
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

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#77776F]"
            />

            <input
              value={search}
              onChange={handleFilterChange(setSearch)}
              placeholder="Search review, product or customer"
              className="w-full rounded-xl border border-[#DED7CB] py-3 pl-10 pr-3 text-sm outline-none focus:border-[#66734A]"
            />
          </div>

          <select
            value={status}
            onChange={handleFilterChange(setStatus)}
            className="rounded-xl border border-[#DED7CB] px-3 py-3 text-sm outline-none focus:border-[#66734A]"
          >
            <option value="all">All review statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>

          <select
            value={rating}
            onChange={handleFilterChange(setRating)}
            className="rounded-xl border border-[#DED7CB] px-3 py-3 text-sm outline-none focus:border-[#66734A]"
          >
            <option value="all">All ratings</option>
            {[5, 4, 3, 2, 1].map((value) => (
              <option key={value} value={value}>
                {value} star{value > 1 ? "s" : ""}
              </option>
            ))}
          </select>

          <select
            value={verified}
            onChange={handleFilterChange(setVerified)}
            className="rounded-xl border border-[#DED7CB] px-3 py-3 text-sm outline-none focus:border-[#66734A]"
          >
            <option value="all">All purchases</option>
            <option value="true">Verified purchases</option>
            <option value="false">Not verified</option>
          </select>

          <button
            onClick={clearFilters}
            className="rounded-xl border border-[#DED7CB] px-4 py-3 text-sm font-medium text-[#77776F] hover:bg-[#F3EDE3]"
          >
            Clear filters
          </button>
        </div>
      </div>

      {/* Reviews table */}
      <div className="overflow-hidden rounded-2xl border border-[#DED7CB] bg-white">
        <div className="flex items-center justify-between border-b border-[#DED7CB] px-5 py-4">
          <div>
            <h2 className="font-semibold text-[#292B25]">
              Customer reviews
            </h2>
            <p className="mt-1 text-xs text-[#77776F]">
              {pagination.totalReviews ?? reviews.length} reviews found
            </p>
          </div>

          <MessageSquare size={21} className="text-[#66734A]" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead className="bg-[#F8F6F2] text-xs uppercase text-[#77776F]">
              <tr>
                <th className="px-5 py-4 font-medium">Customer</th>
                <th className="px-5 py-4 font-medium">Product</th>
                <th className="px-5 py-4 font-medium">Rating</th>
                <th className="px-5 py-4 font-medium">Review</th>
                <th className="px-5 py-4 font-medium">Purchase</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 font-medium">Date</th>
                <th className="px-5 py-4 text-right font-medium">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#DED7CB]">
              {loading ? (
                <tr>
                  <td colSpan="8" className="px-5 py-14 text-center text-sm text-[#77776F]">
                    Loading reviews...
                  </td>
                </tr>
              ) : reviews.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-5 py-14 text-center">
                    <MessageSquare
                      size={30}
                      className="mx-auto text-[#B5AD9F]"
                    />
                    <p className="mt-3 text-sm font-medium text-[#292B25]">
                      No reviews found
                    </p>
                    <p className="mt-1 text-xs text-[#77776F]">
                      Try changing your search or filters.
                    </p>
                  </td>
                </tr>
              ) : (
                reviews.map((review) => (
                  <tr key={review._id} className="hover:bg-[#FCFBF9]">
                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-[#292B25]">
                        {review.user?.name || "Unknown customer"}
                      </p>
                      <p className="mt-1 text-xs text-[#77776F]">
                        {review.user?.email || "—"}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        {review.product?.images?.[0]?.url ? (
                          <img
                            src={review.product.images[0].url}
                            alt={review.product.name}
                            className="h-10 w-10 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F3EDE3] text-[#66734A]">
                            <Package size={17} />
                          </div>
                        )}

                        <span className="max-w-[160px] truncate text-sm text-[#292B25]">
                          {review.product?.name || "Product unavailable"}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <Stars rating={review.rating} />
                    </td>

                    <td className="px-5 py-4">
                      <p className="max-w-[180px] truncate text-sm font-medium text-[#292B25]">
                        {review.title || "No title"}
                      </p>
                      <p className="mt-1 max-w-[180px] truncate text-xs text-[#77776F]">
                        {review.comment}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      {review.isVerifiedPurchase ? (
                        <span className="inline-flex items-center gap-1 text-xs text-green-700">
                          <ShieldCheck size={14} />
                          Verified
                        </span>
                      ) : (
                        <span className="text-xs text-[#77776F]">
                          Unverified
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={review.status} />
                    </td>

                    <td className="px-5 py-4 text-sm text-[#77776F]">
                      {formatDate(review.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openDetails(review)}
                          title="View details"
                          className="rounded-lg border border-[#DED7CB] p-2 text-[#66734A] hover:bg-[#F3EDE3]"
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          onClick={() => handleDelete(review)}
                          title="Delete review"
                          className="rounded-lg border border-[#DED7CB] p-2 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={17} />
                        </button>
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

      {selectedReview && (
        <ReviewDetailsModal
          review={selectedReview}
          onClose={() => setSelectedReview(null)}
          onStatusChange={handleStatusChange}
        />
      )}
    </div>
  );
}
