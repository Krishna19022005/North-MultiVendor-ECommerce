
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Upload,
  LoaderCircle,
  X,
  ImagePlus,
} from "lucide-react";

import {
  createSellerProduct,
  getSellerProduct,
  updateSellerProduct,
} from "../../features/seller/sellerProductApi";

import {
  uploadProductImages,
  deleteProductImage,
} from "../../features/seller/sellerUploadApi";

import { getCategories } from "../../features/categories/categoryApi";

const MAX_IMAGES = 10;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const initialForm = {
  name: "",
  description: "",
  price: "",
  compareAtPrice: "",
  category: "",
  brand: "",
  stock: "0",
  specifications: [],
  status: "draft",
  isFeatured: false,
};

function SellerProductFormPage() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState(initialForm);
  const [categories, setCategories] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [activeProductId, setActiveProductId] = useState(productId || null);

  const [isLoading, setIsLoading] = useState(Boolean(productId));
  const [isSaving, setIsSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingImageId, setDeletingImageId] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const isEditing = Boolean(activeProductId);

  useEffect(() => {
    const loadData = async () => {
      try {
        const categoryResponse = await getCategories();
        setCategories(categoryResponse.categories || []);

        if (productId) {
          const response = await getSellerProduct(productId);
          const product = response.product;

          setForm({
            name: product.name || "",
            description: product.description || "",
            price: String(product.price ?? ""),
            compareAtPrice: product.compareAtPrice ?? "",
            category: product.category?._id || product.category || "",
            brand: product.brand || "",
            stock: String(product.stock ?? 0),
            specifications: Object.entries(
              product.specifications || {}
            ).map(([key, value]) => ({ key, value })),
            status: product.status || "draft",
            isFeatured: Boolean(product.isFeatured),
          });

          setExistingImages(product.images || []);
        }
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load product form."
        );
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [productId]);

  // Clean up temporary image previews
  useEffect(() => {
    return () => {
      selectedFiles.forEach((item) => {
        URL.revokeObjectURL(item.preview);
      });
    };
  }, [selectedFiles]);

  const updateField = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleFileSelection = (event) => {
    setError("");
    setNotice("");

    const files = Array.from(event.target.files || []);
    event.target.value = "";

    if (!files.length) return;

    const availableSlots =
      MAX_IMAGES - existingImages.length - selectedFiles.length;

    if (availableSlots <= 0) {
      setError(`You can upload a maximum of ${MAX_IMAGES} images.`);
      return;
    }

    const validFiles = [];

    for (const file of files) {
      if (!file.type.startsWith("image/")) {
        setError(`${file.name} is not a valid image.`);
        continue;
      }

      if (file.size > MAX_FILE_SIZE) {
        setError(`${file.name} exceeds the 5 MB size limit.`);
        continue;
      }

      if (validFiles.length >= availableSlots) {
        setError(`You can add only ${availableSlots} more image(s).`);
        break;
      }

      validFiles.push(file);
    }

    const newFiles = validFiles.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));

    setSelectedFiles((current) => [...current, ...newFiles]);
  };

  const removeSelectedFile = (index) => {
    setSelectedFiles((current) => {
      const item = current[index];

      if (item) {
        URL.revokeObjectURL(item.preview);
      }

      return current.filter((_, i) => i !== index);
    });
  };

  const handleDeleteExistingImage = async (image) => {
    if (!image.publicId) {
      setError("This image has no Cloudinary public ID.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete this image?"
    );

    if (!confirmed) return;

    setError("");
    setNotice("");
    setDeletingImageId(image.publicId);

    try {
      await deleteProductImage(activeProductId, image.publicId);

      setExistingImages((current) =>
        current.filter((item) => item.publicId !== image.publicId)
      );

      setNotice("Image deleted successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to delete image."
      );
    } finally {
      setDeletingImageId(null);
    }
  };

  const addSpecification = () => {
    updateField("specifications", [
      ...form.specifications,
      { key: "", value: "" },
    ]);
  };

  const updateSpecification = (index, field, value) => {
    updateField(
      "specifications",
      form.specifications.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    );
  };

  const removeSpecification = (index) => {
    updateField(
      "specifications",
      form.specifications.filter((_, i) => i !== index)
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!form.name.trim() || !form.description.trim()) {
      setError("Product name and description are required.");
      return;
    }

    if (!form.category) {
      setError("Please select a category.");
      return;
    }

    if (
      !form.price ||
      !Number.isFinite(Number(form.price)) ||
      Number(form.price) < 0
    ) {
      setError("Enter a valid product price.");
      return;
    }

    if (
      form.compareAtPrice !== "" &&
      (
        !Number.isFinite(Number(form.compareAtPrice)) ||
        Number(form.compareAtPrice) < Number(form.price)
      )
    ) {
      setError("Compare-at price must be greater than or equal to selling price.");
      return;
    }

    if (
      !Number.isInteger(Number(form.stock)) ||
      Number(form.stock) < 0
    ) {
      setError("Enter a valid stock quantity.");
      return;
    }

    if (existingImages.length + selectedFiles.length > MAX_IMAGES) {
      setError(`A product can have a maximum of ${MAX_IMAGES} images.`);
      return;
    }

    const specifications = {};

    for (const item of form.specifications) {
      const key = item.key.trim();
      const value = item.value.trim();

      if (!key && !value) continue;

      if (!key || !value) {
        setError("Complete or remove each specification row.");
        return;
      }

      if (Object.hasOwn(specifications, key)) {
        setError(`Duplicate specification: ${key}`);
        return;
      }

      specifications[key] = value;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      compareAtPrice:
        form.compareAtPrice === ""
          ? null
          : Number(form.compareAtPrice),
      category: form.category,
      brand: form.brand.trim(),
      stock: Number(form.stock),
      specifications,
      status: form.status,
      isFeatured: form.isFeatured,
    };

    try {
      setIsSaving(true);

      let currentProductId = activeProductId;

      // Create or update product details first
      if (currentProductId) {
        await updateSellerProduct(currentProductId, payload);
      } else {
        const response = await createSellerProduct(payload);

        currentProductId = response.product?._id;

        if (!currentProductId) {
          throw new Error(
            "Product was saved, but the server did not return its ID."
          );
        }

        // Keep the ID so a failed image upload can be retried
        setActiveProductId(currentProductId);
      }

      // Upload newly selected images
      if (selectedFiles.length > 0) {
        setUploading(true);

        try {
          const files = selectedFiles.map((item) => item.file);

          await uploadProductImages(currentProductId, files);

          selectedFiles.forEach((item) => {
            URL.revokeObjectURL(item.preview);
          });

          setSelectedFiles([]);
        } finally {
          setUploading(false);
        }
      }

      navigate("/seller/products");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Failed to save product."
      );
    } finally {
      setIsSaving(false);
      setUploading(false);
    }
  };

  const inputClass =
    "mt-2 w-full border border-[#DED7CB] bg-white px-4 py-3 text-sm text-[#292B25] outline-none focus:border-[#66734A]";

  const labelClass = "text-sm font-medium text-[#292B25]";

  if (isLoading) {
    return (
      <div className="flex min-h-72 items-center justify-center">
        <LoaderCircle size={32} className="animate-spin text-[#66734A]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl">
      <Link
        to="/seller/products"
        className="mb-6 inline-flex items-center gap-2 text-sm text-[#77776F] hover:text-[#66734A]"
      >
        <ArrowLeft size={17} />
        Back to Products
      </Link>

      <div className="mb-7">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#66734A]">
          Product Management
        </p>

        <h1 className="mt-2 text-3xl font-semibold text-[#292B25]">
          {isEditing ? "Edit Product" : "Add New Product"}
        </h1>

        <p className="mt-2 text-sm text-[#77776F]">
          Enter your product information below.
        </p>
      </div>

      {error && (
        <div className="mb-5 border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {notice && (
        <div className="mb-5 border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {notice}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <section className="border border-[#DED7CB] bg-white p-5 sm:p-7">
          <h2 className="mb-6 text-lg font-semibold text-[#292B25]">
            Basic Information
          </h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className={labelClass}>
              Product Name *
              <input
                required
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                className={inputClass}
                placeholder="Enter product name"
              />
            </label>

            <label className={labelClass}>
              Brand
              <input
                value={form.brand}
                onChange={(e) => updateField("brand", e.target.value)}
                className={inputClass}
                placeholder="Enter brand"
              />
            </label>

            <label className={`${labelClass} sm:col-span-2`}>
              Description *
              <textarea
                required
                rows={5}
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                className={inputClass}
                placeholder="Describe your product..."
              />
            </label>

            <label className={labelClass}>
              Category *
              <select
                required
                value={form.category}
                onChange={(e) => updateField("category", e.target.value)}
                className={inputClass}
              >
                <option value="">Select category</option>
                {categories.map((category) => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>

            <label className={labelClass}>
              Product Status
              <select
                value={form.status}
                onChange={(e) => updateField("status", e.target.value)}
                className={inputClass}
              >
                <option value="draft">Draft</option>
                <option value="active">Active</option>
              </select>
            </label>
          </div>
        </section>

        {/* Pricing and Inventory */}
        <section className="border border-[#DED7CB] bg-white p-5 sm:p-7">
          <h2 className="mb-6 text-lg font-semibold text-[#292B25]">
            Pricing & Inventory
          </h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className={labelClass}>
              Selling Price (₹) *
              <input
                required
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(e) => updateField("price", e.target.value)}
                className={inputClass}
                placeholder="0.00"
              />
            </label>

            <label className={labelClass}>
              Compare-at Price (₹)
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.compareAtPrice}
                onChange={(e) => updateField("compareAtPrice", e.target.value)}
                className={inputClass}
                placeholder="Optional"
              />
            </label>

            <label className={labelClass}>
              Stock Quantity *
              <input
                required
                type="number"
                min="0"
                step="1"
                value={form.stock}
                onChange={(e) => updateField("stock", e.target.value)}
                className={inputClass}
              />
            </label>
          </div>
        </section>

        {/* Product Images */}
        <section className="border border-[#DED7CB] bg-white p-5 sm:p-7">
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-[#292B25]">
              Product Images
            </h2>

            <p className="mt-1 text-xs text-[#77776F]">
              Upload up to {MAX_IMAGES} images. JPG, PNG, WEBP and other image
              formats supported by your backend. Maximum 5 MB per image.
            </p>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileSelection}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={
              existingImages.length + selectedFiles.length >= MAX_IMAGES
            }
            className="flex w-full flex-col items-center justify-center border border-dashed border-[#DED7CB] py-9 text-[#77776F] transition hover:bg-[#FAF9F6] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ImagePlus size={28} className="text-[#66734A]" />
            <span className="mt-3 text-sm font-medium">
              Choose Product Images
            </span>
            <span className="mt-1 text-xs">
              {existingImages.length + selectedFiles.length}/{MAX_IMAGES} images
            </span>
          </button>

          {existingImages.length > 0 && (
            <div className="mt-6">
              <h3 className="mb-3 text-sm font-medium text-[#292B25]">
                Uploaded Images
              </h3>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {existingImages.map((image) => (
                  <div
                    key={image.publicId || image.url}
                    className="group relative overflow-hidden border border-[#DED7CB]"
                  >
                    <img
                      src={image.url}
                      alt={image.alt || "Product"}
                      className="aspect-square w-full object-cover"
                    />

                    <button
                      type="button"
                      onClick={() => handleDeleteExistingImage(image)}
                      disabled={Boolean(deletingImageId)}
                      className="absolute right-2 top-2 rounded-full bg-white p-2 text-red-600 shadow hover:bg-red-50 disabled:opacity-50"
                      aria-label="Delete uploaded image"
                    >
                      {deletingImageId === image.publicId ? (
                        <LoaderCircle size={16} className="animate-spin" />
                      ) : (
                        <Trash2 size={16} />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {selectedFiles.length > 0 && (
            <div className="mt-6">
              <h3 className="mb-3 text-sm font-medium text-[#292B25]">
                New Images
              </h3>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {selectedFiles.map((item, index) => (
                  <div
                    key={`${item.file.name}-${index}`}
                    className="relative overflow-hidden border border-[#DED7CB]"
                  >
                    <img
                      src={item.preview}
                      alt={item.file.name}
                      className="aspect-square w-full object-cover"
                    />

                    <button
                      type="button"
                      onClick={() => removeSelectedFile(index)}
                      className="absolute right-2 top-2 rounded-full bg-white p-2 text-red-600 shadow hover:bg-red-50"
                      aria-label="Remove selected image"
                    >
                      <X size={16} />
                    </button>

                    <p className="truncate px-2 py-2 text-xs text-[#77776F]">
                      {item.file.name}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Specifications */}
        <section className="border border-[#DED7CB] bg-white p-5 sm:p-7">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-[#292B25]">
                Specifications
              </h2>
              <p className="mt-1 text-xs text-[#77776F]">
                Add details such as material, color or dimensions.
              </p>
            </div>

            <button
              type="button"
              onClick={addSpecification}
              className="flex items-center gap-2 border border-[#DED7CB] px-3 py-2 text-xs text-[#66734A]"
            >
              <Plus size={15} />
              Add Field
            </button>
          </div>

          <div className="space-y-3">
            {form.specifications.map((item, index) => (
              <div key={index} className="flex items-center gap-3">
                <input
                  value={item.key}
                  onChange={(e) =>
                    updateSpecification(index, "key", e.target.value)
                  }
                  className={inputClass}
                  placeholder="Property (e.g. Material)"
                />

                <input
                  value={item.value}
                  onChange={(e) =>
                    updateSpecification(index, "value", e.target.value)
                  }
                  className={inputClass}
                  placeholder="Value (e.g. Cotton)"
                />

                <button
                  type="button"
                  onClick={() => removeSpecification(index)}
                  className="shrink-0 p-2 text-red-600"
                  aria-label="Remove specification"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}

            {form.specifications.length === 0 && (
              <p className="py-5 text-center text-sm text-[#99968D]">
                No specifications added.
              </p>
            )}
          </div>
        </section>

        {/* Featured */}
        <section className="flex items-center justify-between border border-[#DED7CB] bg-white p-5 sm:p-7">
          <div>
            <h2 className="font-semibold text-[#292B25]">
              Featured Product
            </h2>
            <p className="mt-1 text-xs text-[#77776F]">
              Include this product in featured product sections.
            </p>
          </div>

          <input
            type="checkbox"
            checked={form.isFeatured}
            onChange={(e) => updateField("isFeatured", e.target.checked)}
            className="size-5 accent-[#66734A]"
          />
        </section>

        {/* Actions */}
        <div className="flex flex-wrap justify-end gap-3 pb-8">
          <Link
            to="/seller/products"
            className="border border-[#DED7CB] bg-white px-5 py-3 text-sm text-[#292B25]"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={isSaving || uploading || Boolean(deletingImageId)}
            className="flex items-center gap-2 bg-[#66734A] px-6 py-3 text-sm font-medium text-white hover:bg-[#56623D] disabled:opacity-60"
          >
            {isSaving || uploading ? (
              <LoaderCircle size={17} className="animate-spin" />
            ) : (
              <Upload size={17} />
            )}

            {uploading
              ? "Uploading Images..."
              : isSaving
                ? "Saving..."
                : isEditing
                  ? "Save Changes"
                  : "Create Product"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default SellerProductFormPage;
