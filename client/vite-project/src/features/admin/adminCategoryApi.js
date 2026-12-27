
import api from "../../services/api";

const BASE_URL = "/categories";

// Get categories with search, filters and pagination
export const getAdminCategories = async (params = {}) => {
  const { data } = await api.get(`${BASE_URL}/admin`, { params });
  return data;
};

// Get category statistics
export const getAdminCategoryStats = async () => {
  const { data } = await api.get(`${BASE_URL}/admin/stats`);
  return data;
};

// Get individual category details
export const getAdminCategoryDetails = async (categoryId) => {
  const { data } = await api.get(
    `${BASE_URL}/admin/${categoryId}`
  );
  return data;
};

// Create category
export const createCategory = async (categoryData) => {
  const { data } = await api.post(BASE_URL, categoryData);
  return data;
};

// Update category
export const updateCategory = async (categoryId, categoryData) => {
  const { data } = await api.patch(
    `${BASE_URL}/${categoryId}`,
    categoryData
  );
  return data;
};

// Delete category
export const deleteCategory = async (categoryId) => {
  const { data } = await api.delete(
    `${BASE_URL}/${categoryId}`
  );
  return data;
};

export default {
  getAdminCategories,
  getAdminCategoryStats,
  getAdminCategoryDetails,
  createCategory,
  updateCategory,
  deleteCategory,
};
