
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { AlertTriangle } from "lucide-react";

import { deactivateAccount } from "../../features/profile/profileSlice";
import { logout } from "../../features/auth/authSlice";

function DeactivateAccountForm() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { isUpdating, error } = useSelector(
    (state) => state.profile
  );

  const [password, setPassword] = useState("");
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [validationError, setValidationError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError("");

    if (!password.trim()) {
      setValidationError("Please enter your password.");
      return;
    }

    try {
      await dispatch(deactivateAccount({ password })).unwrap();

      // Clear local authentication state after successful deactivation.
      dispatch(logout());
      navigate("/login", { replace: true });
    } catch {
      // Error is stored in the profile Redux state.
    }
  };

  return (
    <section className="border border-red-200 bg-white p-6">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-1 shrink-0 text-red-600" size={22} />

        <div>
          <h2 className="font-semibold text-[#292B25]">
            Deactivate Account
          </h2>

          <p className="mt-1 text-sm text-[#77776F]">
            Deactivating your account will prevent you from signing in.
          </p>
        </div>
      </div>

      {!showConfirmation ? (
        <button
          type="button"
          onClick={() => setShowConfirmation(true)}
          className="mt-5 rounded-lg border border-red-300 px-5 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
        >
          Deactivate My Account
        </button>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <p className="text-sm text-red-600">
            Please confirm your password to deactivate your account.
          </p>

          <div>
            <label
              htmlFor="deactivation-password"
              className="mb-2 block text-sm font-medium text-[#292B25]"
            >
              Current Password
            </label>

            <input
              id="deactivation-password"
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setValidationError("");
              }}
              autoComplete="current-password"
              required
              className="w-full rounded-lg border border-[#DED7CB] px-4 py-3 outline-none focus:border-red-400"
            />
          </div>

          {(validationError || error) && (
            <p role="alert" className="text-sm text-red-600">
              {validationError || error}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={isUpdating}
              className="rounded-lg bg-red-600 px-5 py-3 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
            >
              {isUpdating ? "Deactivating..." : "Confirm Deactivation"}
            </button>

            <button
              type="button"
              onClick={() => {
                setShowConfirmation(false);
                setPassword("");
                setValidationError("");
              }}
              className="rounded-lg border border-[#DED7CB] px-5 py-3 text-sm font-medium text-[#292B25]"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

export default DeactivateAccountForm;
