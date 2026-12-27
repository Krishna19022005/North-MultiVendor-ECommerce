
import { useEffect, useRef, useState } from "react";
import {
  Store,
  Upload,
  LoaderCircle,
  Save,
  ImagePlus,
} from "lucide-react";

import {
  getMyStore,
  updateMyStore,
} from "../../features/seller/sellerStoreApi";

import {
  uploadStoreImage,
} from "../../features/seller/sellerUploadApi";

const initialForm = {
  name: "",
  description: "",
  contactEmail: "",
  phone: "",
};

function SellerStoreSettingsPage() {
  const [form, setForm] = useState(initialForm);
  const [store, setStore] = useState(null);

  const [logoPreview, setLogoPreview] = useState("");
  const [bannerPreview, setBannerPreview] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const logoInputRef = useRef(null);
  const bannerInputRef = useRef(null);

  useEffect(() => {
    const loadStore = async () => {
      try {
        const response = await getMyStore();
        const currentStore = response.store;

        setStore(currentStore);

        setForm({
          name: currentStore.name || "",
          description: currentStore.description || "",
          contactEmail: currentStore.contactEmail || "",
          phone: currentStore.phone || "",
        });

        setLogoPreview(currentStore.logo || "");
        setBannerPreview(currentStore.banner || "");
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load store details."
        );
      } finally {
        setLoading(false);
      }
    };

    loadStore();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSave = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (
      !form.name.trim() ||
      !form.description.trim() ||
      !form.contactEmail.trim() ||
      !form.phone.trim()
    ) {
      setError("Please complete all required fields.");
      return;
    }

    try {
      setSaving(true);

      const response = await updateMyStore({
        name: form.name.trim(),
        description: form.description.trim(),
        contactEmail: form.contactEmail.trim(),
        phone: form.phone.trim(),
      });

      setStore(response.store);
      setSuccess("Store details updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to update store details."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (event, type) => {
    const file = event.target.files?.[0];

    // Allow selecting the same file again
    event.target.value = "";

    if (!file) return;

    setError("");
    setSuccess("");

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must not exceed 5 MB.");
      return;
    }

    try {
      setUploading(type);

      const response = await uploadStoreImage(file, type);
      const imageUrl = response.image.url;

      if (type === "logo") {
        setLogoPreview(imageUrl);
      } else {
        setBannerPreview(imageUrl);
      }

      setStore((current) => ({
        ...current,
        [type]: imageUrl,
      }));

      setSuccess(
        `Store ${type} uploaded successfully.`
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        `Failed to upload store ${type}.`
      );
    } finally {
      setUploading("");
    }
  };

  const inputClass =
    "mt-2 w-full border border-[#DED7CB] bg-white px-4 py-3 text-sm text-[#292B25] outline-none focus:border-[#66734A]";

  const labelClass =
    "text-sm font-medium text-[#292B25]";

  if (loading) {
    return (
      <div className="flex min-h-72 items-center justify-center">
        <LoaderCircle
          size={32}
          className="animate-spin text-[#66734A]"
        />
      </div>
    );
  }

  if (!store) {
    return (
      <div className="border border-[#DED7CB] bg-white p-8 text-center">
        <Store
          size={36}
          className="mx-auto text-[#66734A]"
        />

        <h2 className="mt-4 text-lg font-semibold text-[#292B25]">
          Store not found
        </h2>

        <p className="mt-2 text-sm text-[#77776F]">
          Your seller account does not have an associated store.
        </p>

        {error && (
          <p className="mt-4 text-sm text-red-600">
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl pb-10">
      <div className="mb-7">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#66734A]">
          Store Management
        </p>

        <h1 className="mt-2 text-3xl font-semibold text-[#292B25]">
          Store Settings
        </h1>

        <p className="mt-2 text-sm text-[#77776F]">
          Manage your storefront information and appearance.
        </p>
      </div>

      {error && (
        <div className="mb-5 border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-5 border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* Store Banner */}
      <section className="mb-6 border border-[#DED7CB] bg-white p-5 sm:p-7">
        <h2 className="mb-4 text-lg font-semibold text-[#292B25]">
          Store Banner
        </h2>

        <div className="relative overflow-hidden border border-[#DED7CB] bg-[#F3EDE3]">
          {bannerPreview ? (
            <img
              src={bannerPreview}
              alt="Store banner"
              className="h-48 w-full object-cover sm:h-64"
            />
          ) : (
            <div className="flex h-48 flex-col items-center justify-center text-[#77776F] sm:h-64">
              <ImagePlus size={35} />
              <p className="mt-3 text-sm">
                No banner uploaded
              </p>
            </div>
          )}
        </div>

        <input
          ref={bannerInputRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(event) =>
            handleImageUpload(event, "banner")
          }
        />

        <button
          type="button"
          disabled={Boolean(uploading)}
          onClick={() => bannerInputRef.current?.click()}
          className="mt-4 flex items-center gap-2 border border-[#DED7CB] px-4 py-3 text-sm text-[#66734A] hover:bg-[#FAF9F6] disabled:opacity-50"
        >
          {uploading === "banner" ? (
            <LoaderCircle size={17} className="animate-spin" />
          ) : (
            <Upload size={17} />
          )}

          {uploading === "banner"
            ? "Uploading..."
            : "Upload Banner"}
        </button>
      </section>

      {/* Store Logo */}
      <section className="mb-6 border border-[#DED7CB] bg-white p-5 sm:p-7">
        <h2 className="mb-4 text-lg font-semibold text-[#292B25]">
          Store Logo
        </h2>

        <div className="flex flex-wrap items-center gap-5">
          {logoPreview ? (
            <img
              src={logoPreview}
              alt="Store logo"
              className="size-28 border border-[#DED7CB] bg-[#F3EDE3] object-contain p-2"
            />
          ) : (
            <div className="flex size-28 items-center justify-center border border-dashed border-[#DED7CB] bg-[#F3EDE3] text-[#77776F]">
              <Store size={35} />
            </div>
          )}

          <div>
            <input
              ref={logoInputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={(event) =>
                handleImageUpload(event, "logo")
              }
            />

            <button
              type="button"
              disabled={Boolean(uploading)}
              onClick={() => logoInputRef.current?.click()}
              className="flex items-center gap-2 border border-[#DED7CB] px-4 py-3 text-sm text-[#66734A] hover:bg-[#FAF9F6] disabled:opacity-50"
            >
              {uploading === "logo" ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <Upload size={17} />
              )}

              {uploading === "logo"
                ? "Uploading..."
                : "Upload Logo"}
            </button>

            <p className="mt-2 text-xs text-[#77776F]">
              Maximum file size: 5 MB.
            </p>
          </div>
        </div>
      </section>

      {/* Store Information */}
      <form
        onSubmit={handleSave}
        className="border border-[#DED7CB] bg-white p-5 sm:p-7"
      >
        <h2 className="mb-6 text-lg font-semibold text-[#292B25]">
          Store Information
        </h2>

        <div className="space-y-5">
          <label className={labelClass}>
            Store Name *
            <input
              required
              name="name"
              value={form.name}
              onChange={handleChange}
              className={inputClass}
              placeholder="Enter store name"
            />
          </label>

          <label className={labelClass}>
            Store Description *
            <textarea
              required
              rows={5}
              name="description"
              value={form.description}
              onChange={handleChange}
              className={inputClass}
              placeholder="Describe your store..."
            />
          </label>

          <label className={labelClass}>
            Contact Email *
            <input
              required
              type="email"
              name="contactEmail"
              value={form.contactEmail}
              onChange={handleChange}
              className={inputClass}
              placeholder="store@example.com"
            />
          </label>

          <label className={labelClass}>
            Phone Number *
            <input
              required
              type="tel"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              className={inputClass}
              placeholder="Enter contact number"
            />
          </label>

          <div>
            <label className={labelClass}>
              Store URL
            </label>

            <div className="mt-2 border border-[#DED7CB] bg-[#F3EDE3] px-4 py-3 text-sm text-[#77776F]">
              /store/{store.slug}
            </div>

            <p className="mt-1 text-xs text-[#77776F]">
              Your store URL is currently read-only.
            </p>
          </div>
        </div>

        <div className="mt-7 flex justify-end">
          <button
            type="submit"
            disabled={saving || Boolean(uploading)}
            className="flex items-center gap-2 bg-[#66734A] px-6 py-3 text-sm font-medium text-white hover:bg-[#56623D] disabled:opacity-60"
          >
            {saving ? (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            ) : (
              <Save size={17} />
            )}

            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default SellerStoreSettingsPage;
