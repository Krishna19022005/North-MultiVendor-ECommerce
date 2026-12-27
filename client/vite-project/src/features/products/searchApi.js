
import api from "../../services/api";
import endpoints from "../../services/endpoints";

export const searchProducts = async (params = {}) => {
  const response = await api.get(`${endpoints.search}/products`, {
    params,
  });

  return response.data;
};

export const getSearchFilters = async () => {
  const response = await api.get(`${endpoints.search}/filters`);
  return response.data;
};

export const getSearchSuggestions = async (query) => {
  const response = await api.get(`${endpoints.search}/suggestions`, {
    params: { q: query },
  });

  return response.data;
};
