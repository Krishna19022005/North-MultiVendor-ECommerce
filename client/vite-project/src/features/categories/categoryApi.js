
import api from "../../services/api";
import endpoints from "../../services/endpoints";

export const getCategories = async () => {
  const response = await api.get(endpoints.categories);
  return response.data;
};
