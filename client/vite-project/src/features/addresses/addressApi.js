
import api from "../../services/api";
import endpoints from "../../services/endpoints";

export const getAddresses = async () => {
  const response = await api.get(endpoints.addresses);
  return response.data;
};

export const getAddressById = async (addressId) => {
  const response = await api.get(
    `${endpoints.addresses}/${addressId}`
  );
  return response.data;
};

export const addAddress = async (addressData) => {
  const response = await api.post(
    endpoints.addresses,
    addressData
  );
  return response.data;
};

export const updateAddress = async ({ addressId, addressData }) => {
  const response = await api.patch(
    `${endpoints.addresses}/${addressId}`,
    addressData
  );
  return response.data;
};

export const deleteAddress = async (addressId) => {
  const response = await api.delete(
    `${endpoints.addresses}/${addressId}`
  );
  return response.data;
};

export const setDefaultAddress = async (addressId) => {
  const response = await api.patch(
    `${endpoints.addresses}/${addressId}/default`
  );
  return response.data;
};
