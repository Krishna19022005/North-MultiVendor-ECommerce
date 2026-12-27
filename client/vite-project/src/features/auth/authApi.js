
import api from "../../services/api";
import endpoints from "../../services/endpoints";

export const registerUser = async (userData) => {
  const response = await api.post(
    `${endpoints.auth}/register`,
    userData
  );

  return response.data;
};

export const loginUser = async (credentials) => {
  const response = await api.post(
    `${endpoints.auth}/login`,
    credentials
  );

  return response.data;
};

export const logoutUser = async () => {
  const response = await api.post(
    `${endpoints.auth}/logout`
  );

  return response.data;
};

export const getMe = async () => {
  const response = await api.get(
    `${endpoints.auth}/me`
  );

  return response.data;
};
