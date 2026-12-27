
import api from "../../services/api";
import endpoints from "../../services/endpoints";

export const createRazorpayOrder = async (orderId) => {
  const response = await api.post(
    `${endpoints.payments}/create-order`,
    { orderId }
  );

  return response.data;
};

export const verifyPayment = async (paymentData) => {
  const response = await api.post(
    `${endpoints.payments}/verify`,
    paymentData
  );

  return response.data;
};

export const getPaymentDetails = async (orderId) => {
  const response = await api.get(
    `${endpoints.payments}/${orderId}`
  );

  return response.data;
};
