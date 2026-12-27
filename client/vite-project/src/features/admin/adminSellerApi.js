
import api from "../../services/api";
import endpoints from "../../services/endpoints";

const BASE_URL = endpoints.adminSellers;

export const getSellerApplications = async (status = "") => {
  const { data } = await api.get(`${BASE_URL}/applications`, {
    params: status ? { status } : {},
  });

  return data;
};

export const reviewSellerApplication = async (
  applicationId,
  payload
) => {
  const { data } = await api.patch(
    `${BASE_URL}/applications/${applicationId}/review`,
    payload
  );

  return data;
};
