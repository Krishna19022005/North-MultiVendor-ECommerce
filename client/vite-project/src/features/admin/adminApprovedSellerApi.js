
import api from "../../services/api";

const BASE_URL = "/admin/sellers/approved";

export const getApprovedSellers = async (params = {}) => {
  const { data } = await api.get(BASE_URL, { params });
  return data;
};

export const getApprovedSellerDetails = async (sellerId) => {
  const { data } = await api.get(`${BASE_URL}/${sellerId}`);
  return data;
};

export const updateSellerAccountStatus = async (sellerId, isActive) => {
  const { data } = await api.patch(
    `${BASE_URL}/${sellerId}/account-status`,
    { isActive }
  );

  return data;
};

export const updateSellerStoreStatus = async (sellerId, status) => {
  const { data } = await api.patch(
    `${BASE_URL}/${sellerId}/store-status`,
    { status }
  );

  return data;
};
