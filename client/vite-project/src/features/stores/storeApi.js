
import api from "../../services/api";
import endpoints from "../../services/endpoints";

export const getPublicStores = async (params = {}) => {
  const response = await api.get(
    `${endpoints.store}/public`,
    { params }
  );

  return response.data;
};

export const getPublicStoreBySlug = async (slug) => {
  const response = await api.get(
    `${endpoints.store}/${slug}`
  );

  return response.data;
};

export const getPublicStoreProducts = async (
  slug,
  params = {}
) => {
  const response = await api.get(
    `${endpoints.store}/${slug}/products`,
    { params }
  );

  return response.data;
};
