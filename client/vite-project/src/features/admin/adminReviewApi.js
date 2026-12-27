
import api from "../../services/api";

const BASE_URL = "/reviews/admin";

export const getAdminReviews = async (params = {}) => {
  const { data } = await api.get(`${BASE_URL}/all`, { params });
  return data;
};

export const getAdminReviewStats = async () => {
  const { data } = await api.get(`${BASE_URL}/stats`);
  return data;
};

export const getAdminReviewDetails = async (reviewId) => {
  const { data } = await api.get(`${BASE_URL}/${reviewId}`);
  return data;
};

export const updateAdminReviewStatus = async (reviewId, status) => {
  const { data } = await api.patch(
    `${BASE_URL}/${reviewId}/status`,
    { status }
  );
  return data;
};

export const deleteAdminReview = async (reviewId) => {
  const { data } = await api.delete(`${BASE_URL}/${reviewId}`);
  return data;
};
