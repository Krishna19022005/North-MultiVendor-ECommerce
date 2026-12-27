
import api from "../../services/api";

const BASE_URL = "/payouts/admin";

export const getAdminPayouts = async (params = {}) => {
  const { data } = await api.get(`${BASE_URL}/all`, { params });
  return data;
};

export const getAdminPayoutStats = async () => {
  const { data } = await api.get(`${BASE_URL}/stats`);
  return data;
};

export const getAdminPayoutDetails = async (payoutId) => {
  const { data } = await api.get(`${BASE_URL}/${payoutId}`);
  return data;
};

export const processAdminPayout = async (
  payoutId,
  status,
  transactionReference
) => {
  const { data } = await api.patch(
    `${BASE_URL}/${payoutId}/process`,
    { status, transactionReference }
  );

  return data;
};
