
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { updateProfile, clearProfileMessages } from "../../features/profile/profileSlice";
import { updateAuthUser } from "../../features/auth/authSlice";

function EditProfileForm() {
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);
  const { isUpdating, error, successMessage } = useSelector(
    (state) => state.profile
  );

  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
  });

  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    setFormData({
      name: user?.name || "",
      email: user?.email || "",
    });
  }, [user]);

  useEffect(() => {
    return () => {
      dispatch(clearProfileMessages());
    };
  }, [dispatch]);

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

    const name = formData.name.trim();
    const email = formData.email.trim().toLowerCase();

    if (name.length < 2) {
      setValidationError("Name must contain at least 2 characters.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setValidationError("Please enter a valid email address.");
      return;
    }

    try {
      const result = await dispatch(
        updateProfile({ name, email })
      ).unwrap();

      dispatch(updateAuthUser(result.user));
    } catch {
      // Error is stored in the profile Redux state.
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[#DED7CB] bg-white p-6 sm:p-8"
    >
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-[#292B25]">
          Edit Profile
        </h2>
        <p className="mt-1 text-sm text-[#77776F]">
          Update your personal account information.
        </p>
      </div>

      <div className="space-y-5">
        <div>
          <label
            htmlFor="profile-name"
            className="mb-2 block text-sm font-medium text-[#292B25]"
          >
            Full Name
          </label>

          <input
            id="profile-name"
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            minLength={2}
            className="w-full rounded-lg border border-[#DED7CB] px-4 py-3 outline-none focus:border-[#66734A]"
          />
        </div>

        <div>
          <label
            htmlFor="profile-email"
            className="mb-2 block text-sm font-medium text-[#292B25]"
          >
            Email Address
          </label>

          <input
            id="profile-email"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            className="w-full rounded-lg border border-[#DED7CB] px-4 py-3 outline-none focus:border-[#66734A]"
          />
        </div>
      </div>

      {(validationError || error) && (
        <p role="alert" className="mt-4 text-sm text-red-600">
          {validationError || error}
        </p>
      )}

      {successMessage && (
        <p role="status" className="mt-4 text-sm text-green-700">
          {successMessage}
        </p>
      )}

      <button
        type="submit"
        disabled={isUpdating}
        className="mt-6 rounded-lg bg-[#66734A] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#56633D] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isUpdating ? "Saving Changes..." : "Save Changes"}
      </button>
    </form>
  );
}

export default EditProfileForm;
