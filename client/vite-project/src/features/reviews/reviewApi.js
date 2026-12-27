
import api from "../../services/api";
import endpoints from "../../services/endpoints";

const reviewBase = endpoints.reviews;

export const getProductReviews = async (productId) => {
  const response = await api.get(
    `${reviewBase}/product/${productId}`
  );

  return response.data;
};

export const getProductRating = async (productId) => {
  const response = await api.get(
    `${reviewBase}/product/${productId}/rating`
  );

  return response.data;
};

export const addReview = async (reviewData) => {
  const response = await api.post(reviewBase, reviewData);
  return response.data;
};

export const updateReview = async (reviewId, reviewData) => {
  const response = await api.patch(
    `${reviewBase}/${reviewId}`,
    reviewData
  );

  return response.data;
};

export const deleteReview = async (reviewId) => {
  const response = await api.delete(
    `${reviewBase}/${reviewId}`
  );

  return response.data;
};

export const updateReviewStatus = async (reviewId, status) => {
  const response = await api.patch(
    `${reviewBase}/admin/${reviewId}/status`,
    { status }
  );

  return response.data;
};
