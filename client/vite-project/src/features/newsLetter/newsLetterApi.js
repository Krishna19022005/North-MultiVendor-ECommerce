
import api from "../../services/api";

export const subscribeToNewsletter = async (email) => {
  const { data } = await api.post("/newsletter/subscribe", {
    email,
  });

  return data;
};
