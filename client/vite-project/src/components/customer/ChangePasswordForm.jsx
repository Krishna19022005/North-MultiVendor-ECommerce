
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";

import {
  changePassword,
  clearProfileMessages,
} from "../../features/profile/profileSlice";

function ChangePasswordForm() {
  const dispatch = useDispatch();

  const { isUpdating, error, successMessage } = useSelector(
    (state) => state.profile
  );

  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswords, setShowPasswords] = useState(false);
  const [validationError, setValidationError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setValidationError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setValidationError("");
    dispatch(clearProfileMessages());

    if (formData.newPassword.length < 8) {
      setValidationError("New password must be at least 8 characters.");
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setValidationError("New passwords do not match.");
      return;
    }

    if (formData.currentPassword === formData.newPassword) {
      setValidationError("New password must be different from current password.");
      return;
    }

    try {
      await dispatch(
        changePassword({
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword,
        })
      ).unwrap();

      setFormData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch {
      // Error is stored in the profile Redux state.
    }
  };

  const inputClass =
    "w-full rounded-lg border border-[#DED7CB] px-4 py-3 pr-12 outline-none focus:border-[#66734A]";

  return (
    <section className="border border-[#DED7CB] bg-white p-6 sm:p-8">
      <div className="mb-6 flex items-center gap-3">
        <div className="grid size-11 place-items-center bg-[#EEF0E8] text-[#66734A]">
          <LockKeyhole size={21} />
        </div>

        <div>
          <h2 className="text-lg font-semibold text-[#292B25]">
            Change Password
          </h2>
          <p className="mt-1 text-sm text-[#77776F]">
            Keep your account secure with a strong password.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {[
          {
            label: "Current Password",
            name: "currentPassword",
          },
          {
            label: "New Password",
            name: "newPassword",
          },
          {
            label: "Confirm New Password",
            name: "confirmPassword",
          },
        ].map((field) => (
          <div key={field.name}>
            <label
              htmlFor={field.name}
              className="mb-2 block text-sm font-medium text-[#292B25]"
            >
              {field.label}
            </label>

            <div className="relative">
              <input
                id={field.name}
                type={showPasswords ? "text" : "password"}
                name={field.name}
                value={formData[field.name]}
                onChange={handleChange}
                required
                minLength={field.name !== "currentPassword" ? 8 : undefined}
                autoComplete={
                  field.name === "currentPassword"
                    ? "current-password"
                    : "new-password"
                }
                className={inputClass}
              />

              <button
                type="button"
                onClick={() => setShowPasswords((prev) => !prev)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#77776F]"
                aria-label={showPasswords ? "Hide passwords" : "Show passwords"}
              >
                {showPasswords ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
        ))}

        {(validationError || error) && (
          <p role="alert" className="text-sm text-red-600">
            {validationError || error}
          </p>
        )}

        {successMessage && (
          <p role="status" className="text-sm text-green-700">
            {successMessage}
          </p>
        )}

        <button
          type="submit"
          disabled={isUpdating}
          className="rounded-lg bg-[#66734A] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#56633D] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isUpdating ? "Updating Password..." : "Update Password"}
        </button>
      </form>
    </section>
  );
}

export default ChangePasswordForm;
