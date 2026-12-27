
import api from "../../services/api";
import endpoints from "../../services/endpoints";

const BASE_URL = endpoints.upload;

// Upload multiple product images
export const uploadProductImages = async (productId, files) => {
  const formData = new FormData();

  files.forEach((file) => {
    formData.append("images", file);
  });

  const { data } = await api.post(
    `${BASE_URL}/products/${productId}/images`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return data;
};

// Delete an existing product image
export const deleteProductImage = async (productId, publicId) => {
  const { data } = await api.delete(
    `${BASE_URL}/products/${productId}/images`,
    {
      data: { publicId },
    }
  );

  return data;
};

// Upload store logo or banner
export const uploadStoreImage = async (file, type) => {
  const formData = new FormData();

  formData.append("image", file);
  formData.append("type", type);

  const { data } = await api.post(
    `${BASE_URL}/store`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return data;
};
