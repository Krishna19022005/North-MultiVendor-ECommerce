import api from "../../services/api";
import endpoints from "../../services/endpoints";

const BASE_URL = endpoints.seller;

export const submitSellerApplication = async (applicationData) => {
  const { data } = await api.post(`${BASE_URL}/apply`, applicationData);
  return data;
};

export const getSellerApplicationStatus = async () => {
  const { data } = await api.get(`${BASE_URL}/status`);
  return data;
};