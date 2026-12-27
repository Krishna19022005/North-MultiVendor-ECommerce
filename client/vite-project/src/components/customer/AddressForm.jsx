
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  createAddress,
  editAddress,
} from "../../features/addresses/addressSlice";

const initialFormData = {
  fullName: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  landmark: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India",
  addressType: "home",
  isDefault: false,
};

function AddressForm({ address = null, onSuccess, onCancel }) {
  const dispatch = useDispatch();

  const { isSubmitting, error } = useSelector(
    (state) => state.addresses
  );

  const [formData, setFormData] = useState(initialFormData);
  const [validationError, setValidationError] = useState("");

  const isEditing = Boolean(address);

  useEffect(() => {
    if (address) {
      setFormData({
        fullName: address.fullName || "",
        phone: address.phone || "",
        addressLine1: address.addressLine1 || "",
        addressLine2: address.addressLine2 || "",
        landmark: address.landmark || "",
        city: address.city || "",
        state: address.state || "",
        postalCode: address.postalCode || "",
        country: address.country || "India",
        addressType: address.addressType || "home",
        isDefault: Boolean(address.isDefault),
      });
    } else {
      setFormData(initialFormData);
    }
  }, [address]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    setValidationError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError("");

    const requiredFields = [
      "fullName",
      "phone",
      "addressLine1",
      "city",
      "state",
      "postalCode",
    ];

    const hasEmptyField = requiredFields.some(
      (field) => !String(formData[field]).trim()
    );

    if (hasEmptyField) {
      setValidationError("Please fill in all required fields.");
      return;
    }

    try {
      if (isEditing) {
        await dispatch(
          editAddress({
            addressId: address._id,
            addressData: formData,
          })
        ).unwrap();
      } else {
        await dispatch(createAddress(formData)).unwrap();
      }

      onSuccess?.();
    } catch {
      // Redux stores the API error.
    }
  };

  const inputClass = "w-full rounded-lg border border-[#DED7CB] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#66734A]";

  const fields = [
    { name: "fullName", label: "Full Name", required: true },
    { name: "phone", label: "Phone Number", required: true },
    { name: "addressLine1", label: "Address Line 1", required: true },
    { name: "addressLine2", label: "Address Line 2" },
    { name: "landmark", label: "Landmark" },
    { name: "city", label: "City", required: true },
    { name: "state", label: "State", required: true },
    { name: "postalCode", label: "Postal Code", required: true },
    { name: "country", label: "Country", required: true },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        {fields.map((field) => (
          <div
            key={field.name}
            className={
              field.name === "addressLine1" ||
              field.name === "addressLine2"
                ? "sm:col-span-2"
                : ""
            }
          >
            <label
              htmlFor={field.name}
              className="mb-2 block text-sm font-medium text-[#292B25]"
            >
              {field.label}
              {field.required && (
                <span className="ml-1 text-red-500">*</span>
              )}
            </label>

            <input
              id={field.name}
              name={field.name}
              type="text"
              value={formData[field.name]}
              onChange={handleChange}
              required={field.required}
              className={inputClass}
            />
          </div>
        ))}

        <div>
          <label
            htmlFor="addressType"
            className="mb-2 block text-sm font-medium text-[#292B25]"
          >
            Address Type
          </label>

          <select
            id="addressType"
            name="addressType"
            value={formData.addressType}
            onChange={handleChange}
            className={inputClass}
          >
            <option value="home">Home</option>
            <option value="work">Work</option>
            <option value="other">Other</option>
          </select>
        </div>
      </div>

      <label className="flex items-center gap-3 text-sm text-[#292B25]">
        <input
          type="checkbox"
          name="isDefault"
          checked={formData.isDefault}
          onChange={handleChange}
          className="size-4 accent-[#66734A]"
        />
        Set as default delivery address
      </label>

      {(validationError || error) && (
        <p role="alert" className="text-sm text-red-600">
          {validationError || error}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-[#66734A] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#56633D] disabled:opacity-60"
        >
          {isSubmitting
            ? "Saving..."
            : isEditing
              ? "Update Address"
              : "Save Address"}
        </button>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-[#DED7CB] px-6 py-3 text-sm font-medium text-[#292B25]"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default AddressForm;
