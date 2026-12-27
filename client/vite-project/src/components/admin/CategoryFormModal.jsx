
import { useEffect, useState } from "react";
import { X, ImagePlus, LoaderCircle } from "lucide-react";

import {
  createCategory,
  updateCategory,
  getAdminCategories,
} from "../../features/admin/adminCategoryApi";

const initialForm = {
  name: "",
  description: "",
  image: "",
  parentCategory: "",
  isActive: true,
};

export default function CategoryFormModal({
  open,
  category,
  onClose,
  onSaved,
}) {
  const [form, setForm] = useState(initialForm);
  const [parentCategories, setParentCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchingParents, setFetchingParents] = useState(false);
  const [error, setError] = useState("");

  const isEditing = Boolean(category);

  useEffect(() => {
    if (!open) return;

    setForm(
      category
        ? {
            name: category.name || "",
            description: category.description || "",
            image: category.image || "",
            parentCategory:
              category.parentCategory?._id ||
              category.parentCategory ||
              "",
            isActive: category.isActive ?? true,
          }
        : initialForm
    );

    setError("");
  }, [open, category]);

  useEffect(() => {
    if (!open) return;

    const fetchParents = async () => {
      try {
        setFetchingParents(true);

        const result = await getAdminCategories({
          page: 1,
          limit: 50,
          status: "active",
        });

        setParentCategories(
          (result.categories || []).filter(
            (item) => item._id !== category?._id
          )
        );
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Could not load parent categories."
        );
      } finally {
        setFetchingParents(false);
      }
    };

    fetchParents();
  }, [open, category]);

  if (!open) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.name.trim()) {
      setError("Category name is required.");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        image: form.image.trim(),
        parentCategory: form.parentCategory || null,
        isActive: form.isActive,
      };

      if (isEditing) {
        await updateCategory(category._id, payload);
      } else {
        await createCategory(payload);
      }

      onSaved();
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to save category."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white">
        <div className="flex items-center justify-between border-b border-[#DED7CB] p-5">
          <div>
            <h2 className="text-lg font-semibold text-[#292B25]">
              {isEditing ? "Edit Category" : "Create Category"}
            </h2>
            <p className="mt-1 text-xs text-[#77776F]">
              Add category information and configure its visibility.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-lg p-2 text-[#77776F] hover:bg-[#F3EDE3]"
            aria-label="Close"
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#292B25]">
              Category Name *
            </label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Electronics"
              maxLength={80}
              required
              className="w-full rounded-lg border border-[#DED7CB] px-3 py-2.5 text-sm outline-none focus:border-[#66734A]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#292B25]">
              Description
            </label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={3}
              placeholder="Describe this category..."
              className="w-full resize-y rounded-lg border border-[#DED7CB] px-3 py-2.5 text-sm outline-none focus:border-[#66734A]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#292B25]">
              Image URL
            </label>
            <input
              name="image"
              type="url"
              value={form.image}
              onChange={handleChange}
              placeholder="https://example.com/category.jpg"
              className="w-full rounded-lg border border-[#DED7CB] px-3 py-2.5 text-sm outline-none focus:border-[#66734A]"
            />

            {form.image && (
              <div className="mt-3 overflow-hidden rounded-xl border border-[#DED7CB]">
                <img
                  src={form.image}
                  alt="Category preview"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                  onLoad={(e) => {
                    e.currentTarget.style.display = "block";
                  }}
                  className="max-h-48 w-full object-cover"
                />
              </div>
            )}

            {!form.image && (
              <div className="mt-3 flex items-center gap-2 rounded-lg bg-[#F8F6F2] p-4 text-sm text-[#77776F]">
                <ImagePlus size={18} />
                Image preview will appear here.
              </div>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#292B25]">
              Parent Category
            </label>
            <select
              name="parentCategory"
              value={form.parentCategory}
              onChange={handleChange}
              disabled={fetchingParents}
              className="w-full rounded-lg border border-[#DED7CB] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#66734A] disabled:opacity-60"
            >
              <option value="">None — top-level category</option>
              {parentCategories.map((parent) => (
                <option key={parent._id} value={parent._id}>
                  {parent.name}
                </option>
              ))}
            </select>

            {fetchingParents && (
              <p className="mt-1 text-xs text-[#77776F]">
                Loading categories...
              </p>
            )}
          </div>

          <label className="flex cursor-pointer items-center gap-3 rounded-lg bg-[#F8F6F2] p-3">
            <input
              type="checkbox"
              name="isActive"
              checked={form.isActive}
              onChange={handleChange}
              className="h-4 w-4 accent-[#66734A]"
            />
            <span>
              <span className="block text-sm font-medium text-[#292B25]">
                Active category
              </span>
              <span className="text-xs text-[#77776F]">
                Active categories can appear on the customer website.
              </span>
            </span>
          </label>

          <div className="flex justify-end gap-3 border-t border-[#DED7CB] pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-lg border border-[#DED7CB] px-4 py-2.5 text-sm font-medium text-[#292B25] hover:bg-[#F3EDE3]"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading || fetchingParents}
              className="inline-flex items-center gap-2 rounded-lg bg-[#66734A] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#56623D] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading && (
                <LoaderCircle size={16} className="animate-spin" />
              )}
              {loading
                ? "Saving..."
                : isEditing
                  ? "Save Changes"
                  : "Create Category"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
