
import api from "../../services/api";
import endpoints from "../../services/endpoints";

// Fetch the logged-in user's cart
export const getMyCart = async () => {
  const response = await api.get(endpoints.cart);
  return response.data;
};

// Add a product to cart
export const addProductToCart = async ({ productId, quantity = 1 }) => {
  const response = await api.post(`${endpoints.cart}/add`, {
    productId,
    quantity,
  });
  return response.data;
};

// Update product quantity
export const updateCartQuantity = async ({ productId, quantity }) => {
  const response = await api.patch(
    `${endpoints.cart}/update/${productId}`,
    { quantity }
  );
  return response.data;
};

// Remove a product
export const removeProductFromCart = async (productId) => {
  const response = await api.delete(
    `${endpoints.cart}/remove/${productId}`
  );
  return response.data;
};

// Clear the entire cart
export const clearServerCart = async () => {
  const response = await api.delete(`${endpoints.cart}/clear`);
  return response.data;
};

// Get total cart quantity
export const getCartCount = async () => {
  const response = await api.get(`${endpoints.cart}/count`);
  return response.data;
};
