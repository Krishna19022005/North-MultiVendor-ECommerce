
import api from "../../services/api";

const BASE_URL = "/admin/users";

// Fetch users with filters and pagination
export const getAdminUsers = async (params = {}) => {
  const { data } = await api.get(BASE_URL, { params });
  return data;
};

// Fetch individual user details
export const getAdminUserDetails = async (userId) => {
  const { data } = await api.get(`${BASE_URL}/${userId}`);
  return data;
};
export const getAdminUserStats = async () => {
  const { data } = await api.get(`${BASE_URL}/stats`);
  return data;
};

// Activate or deactivate a user
export const updateAdminUserStatus = async (userId, isActive) => {
  const { data } = await api.patch(
    `${BASE_URL}/${userId}/status`,
    { isActive }
  );

  return data;
};
