
import { useCallback, useEffect, useState } from "react";
import {
  Star,
  LoaderCircle,
  Pencil,
  Trash2,
  MessageSquare,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";

import {
  getProductReviews,
  getProductRating,
  addReview,
  updateReview,
  deleteReview,
} from "../../features/reviews/reviewApi";

function ProductReviews({ productId }) {
  const { user, isAuthenticated } = useSelector(
    (state) => state.auth
  );

  const isCustomer = user?.roles?.includes("customer");

  const [reviews, setReviews] = useState([]);
  const [ratingData, setRatingData] = useState({
    averageRating: 0,
    totalReviews: 0,
  });

  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");

  const [editingReviewId, setEditingReviewId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchReviews = useCallback(async () => {
    if (!productId) return;

    try {
      setIsLoading(true);
      setError("");

      const [reviewsResponse, ratingResponse] = await Promise.all([
        getProductReviews(productId),
        getProductRating(productId),
      ]);

      setReviews(reviewsResponse.reviews || []);

      setRatingData({
        averageRating: ratingResponse.averageRating || 0,
        totalReviews: ratingResponse.totalReviews || 0,
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load product reviews."
      );
    } finally {
      setIsLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const resetForm = () => {
    setRating(5);
    setTitle("");
    setComment("");
    setEditingReviewId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!comment.trim()) {
      setError("Please write a review.");
      return;
    }

    if (comment.trim().length < 5) {
      setError("Your review must contain at least 5 characters.");
      return;
    }

    try {
      setIsSubmitting(true);
      setError("");
      setSuccess("");

      const reviewData = {
        rating,
        title: title.trim(),
        comment: comment.trim(),
      };

      if (editingReviewId) {
        const response = await updateReview(
          editingReviewId,
          reviewData
        );

        setSuccess(
          response.message ||
          "Review updated and submitted for approval."
        );
      } else {
        const response = await addReview({
          productId,
          ...reviewData,
        });

        setSuccess(
          response.message ||
          "Review submitted for approval."
        );
      }

      resetForm();
      await fetchReviews();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to submit your review."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (review) => {
    setEditingReviewId(review._id);
    setRating(review.rating);
    setTitle(review.title || "");
    setComment(review.comment || "");
    setError("");
    setSuccess("");

    document
      .getElementById("review-form")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = async (reviewId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this review?"
    );

    if (!confirmed) return;

    try {
      setIsDeleting(reviewId);
      setError("");
      setSuccess("");

      const response = await deleteReview(reviewId);

      setSuccess(response.message || "Review deleted.");
      await fetchReviews();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete review."
      );
    } finally {
      setIsDeleting(null);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const renderStars = (value, interactive = false) => (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={!interactive}
          onClick={() => interactive && setRating(star)}
          aria-label={`${star} star${star > 1 ? "s" : ""}`}
          className={
            interactive
              ? "cursor-pointer transition hover:scale-110"
              : "cursor-default"
          }
        >
          <Star
            size={interactive ? 25 : 17}
            className={
              star <= value
                ? "fill-[#66734A] text-[#66734A]"
                : "fill-transparent text-[#C8C2B7]"
            }
          />
        </button>
      ))}
    </div>
  );

  return (
    <section className="mt-16 border-t border-[#DED7CB] pt-12">
      <div className="mb-10">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#66734A]">
          Customer Feedback
        </p>

        <h2 className="text-3xl font-semibold text-[#292B25]">
          Reviews & Ratings
        </h2>
      </div>

      {/* Rating Summary */}
      <div className="mb-10 flex flex-wrap items-center gap-6 rounded-lg bg-[#F3EDE3] p-6">
        <div>
          <p className="text-5xl font-semibold text-[#292B25]">
            {ratingData.averageRating.toFixed(1)}
          </p>

          <div className="mt-2">
            {renderStars(Math.round(ratingData.averageRating))}
          </div>

          <p className="mt-2 text-sm text-[#77776F]">
            {ratingData.totalReviews}{" "}
            {ratingData.totalReviews === 1 ? "review" : "reviews"}
          </p>
        </div>

        <div className="border-l border-[#DED7CB] pl-6">
          <p className="text-sm text-[#77776F]">
            Average customer rating
          </p>

          <p className="mt-1 font-medium text-[#292B25]">
            Based on approved reviews
          </p>
        </div>
      </div>

      {/* Feedback Messages */}
      {error && (
        <div className="mb-5 rounded-md bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-5 rounded-md bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* Write Review */}
      {isAuthenticated && isCustomer && (
        <div
          id="review-form"
          className="mb-12 rounded-lg border border-[#DED7CB] p-6"
        >
          <h3 className="mb-5 text-xl font-semibold text-[#292B25]">
            {editingReviewId ? "Edit Your Review" : "Write a Review"}
          </h3>

          <form onSubmit={handleSubmit}>
            <label className="mb-2 block text-sm font-medium text-[#292B25]">
              Your Rating
            </label>

            <div className="mb-6">
              {renderStars(rating, true)}
            </div>

            <div className="mb-5">
              <label
                htmlFor="review-title"
                className="mb-2 block text-sm font-medium text-[#292B25]"
              >
                Review Title (Optional)
              </label>

              <input
                id="review-title"
                type="text"
                maxLength={100}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Summarize your experience"
                className="w-full rounded-md border border-[#DED7CB] bg-white px-4 py-3 text-sm outline-none focus:border-[#66734A]"
              />
            </div>

            <div className="mb-5">
              <label
                htmlFor="review-comment"
                className="mb-2 block text-sm font-medium text-[#292B25]"
              >
                Your Review
              </label>

              <textarea
                id="review-comment"
                rows={5}
                maxLength={2000}
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience with this product..."
                className="w-full resize-none rounded-md border border-[#DED7CB] bg-white px-4 py-3 text-sm outline-none focus:border-[#66734A]"
              />

              <p className="mt-1 text-right text-xs text-[#77776F]">
                {comment.length}/2000
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-2 bg-[#66734A] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#53613B] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting && (
                  <LoaderCircle size={16} className="animate-spin" />
                )}

                {editingReviewId ? "Update Review" : "Submit Review"}
              </button>

              {editingReviewId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="border border-[#DED7CB] px-6 py-3 text-sm"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <p className="mt-4 text-xs text-[#77776F]">
            Your review will be visible after admin approval.
          </p>
        </div>
      )}

      {!isAuthenticated && (
        <div className="mb-12 rounded-lg border border-[#DED7CB] p-6">
          <p className="text-sm text-[#77776F]">
            Please log in to write a product review.
          </p>

          <Link
            to="/login"
            className="mt-3 inline-block text-sm font-medium text-[#66734A] underline"
          >
            Log in
          </Link>
        </div>
      )}

      {/* Reviews List */}
      <div>
        <div className="mb-6 flex items-center justify-between">
          <h3 className="text-xl font-semibold text-[#292B25]">
            Customer Reviews
          </h3>

          <span className="text-sm text-[#77776F]">
            {ratingData.totalReviews} reviews
          </span>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <LoaderCircle
              size={30}
              className="animate-spin text-[#66734A]"
            />
          </div>
        ) : reviews.length === 0 ? (
          <div className="py-12 text-center">
            <MessageSquare
              size={35}
              className="mx-auto mb-3 text-[#A7A296]"
            />

            <p className="font-medium text-[#292B25]">
              No reviews yet
            </p>

            <p className="mt-1 text-sm text-[#77776F]">
              Be the first to share your experience.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#DED7CB]">
            {reviews.map((review) => {
              const isOwnReview =
                String(review.user?._id) ===
                String(user?._id || user?.id);

              return (
                <article key={review._id} className="py-7">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="font-medium text-[#292B25]">
                        {review.user?.name || "Customer"}
                      </p>

                      <div className="mt-2">
                        {renderStars(review.rating)}
                      </div>
                    </div>

                    <p className="text-xs text-[#77776F]">
                      {formatDate(review.createdAt)}
                    </p>
                  </div>

                  {review.title && (
                    <h4 className="mt-4 font-semibold text-[#292B25]">
                      {review.title}
                    </h4>
                  )}

                  <p className="mt-2 whitespace-pre-line text-sm leading-7 text-[#77776F]">
                    {review.comment}
                  </p>

                  {review.isVerifiedPurchase && (
                    <span className="mt-3 inline-block text-xs font-medium text-[#54805B]">
                      Verified Purchase
                    </span>
                  )}

                  {isOwnReview && (
                    <div className="mt-4 flex gap-4">
                      <button
                        type="button"
                        onClick={() => handleEdit(review)}
                        className="flex items-center gap-1 text-xs text-[#66734A]"
                      >
                        <Pencil size={14} />
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(review._id)}
                        disabled={isDeleting === review._id}
                        className="flex items-center gap-1 text-xs text-red-600 disabled:opacity-50"
                      >
                        {isDeleting === review._id ? (
                          <LoaderCircle
                            size={14}
                            className="animate-spin"
                          />
                        ) : (
                          <Trash2 size={14} />
                        )}
                        Delete
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default ProductReviews;
