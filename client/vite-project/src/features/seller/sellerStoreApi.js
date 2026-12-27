
import api from "../../services/api";
import endpoints from "../../services/endpoints";

const BASE_URL = endpoints.store;

export const getMyStore = async () => {
  const { data } = await api.get(`${BASE_URL}/my-store`);
  return data;
};

export const updateMyStore = async (storeData) => {
  const { data } = await api.patch(
    `${BASE_URL}/my-store`,
    storeData
  );

  return data;
};
