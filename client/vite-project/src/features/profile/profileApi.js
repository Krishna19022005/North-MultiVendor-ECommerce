
import api from "../../services/api";

export const getMyProfile = async () => {
  const response = await api.get("/profile/me");
  return response.data;
};

export const updateMyProfile = async (profileData) => {
  const response = await api.patch("/profile/update", profileData);
  return response.data;
};

export const changeMyPassword = async (passwordData) => {
  const response = await api.patch(
    "/profile/change-password",
    passwordData
  );

  return response.data;
};

export const deactivateMyAccount = async (passwordData) => {
  const response = await api.patch(
    "/profile/deactivate",
    passwordData
  );

  return response.data;
};
