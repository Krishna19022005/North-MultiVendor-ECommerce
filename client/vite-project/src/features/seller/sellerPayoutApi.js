
import api from "../../services/api";
import endpoints from "../../services/endpoints";

const BASE_URL = endpoints.payouts;

export const getSellerEarnings = async () => {
  const { data } = await api.get(`${BASE_URL}/earnings`);
  return data;
};

export const requestSellerPayout = async () => {
  const { data } = await api.post(`${BASE_URL}/request`);
  return data;
};

export const getMyPayouts = async () => {
  const { data } = await api.get(`${BASE_URL}/my`);
  return data;
};
