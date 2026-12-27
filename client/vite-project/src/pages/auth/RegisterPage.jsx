
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Eye,
  EyeOff,
  ArrowRight,
  Loader2,
} from "lucide-react";

import {
  register,
  clearAuthError,
} from "../../features/auth/authSlice";

function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [passwordError, setPasswordError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { isLoading, error } = useSelector(
    (state) => state.auth
  );

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    dispatch(clearAuthError());
    setPasswordError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password.length < 8) {
      setPasswordError(
        "Password must contain at least 8 characters."
      );
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setPasswordError("Passwords do not match.");
      return;
    }

    setPasswordError("");

    try {
      await dispatch(
        register({
          name: formData.name.trim(),
          email: formData.email.trim(),
          password: formData.password,
        })
      ).unwrap();

      navigate("/login", {
        state: {
          message: "Account created successfully. Please sign in.",
        },
      });
    } catch (error) {
      // Registration errors are displayed from Redux state.
    }
  };

  return (
    <main className="grid min-h-screen bg-[#F3EDE3] lg:grid-cols-2">

      {/* Left Side - Branding */}
      <section className="relative hidden overflow-hidden bg-[#292B25] lg:flex lg:flex-col lg:justify-between lg:p-16">
        <Link
          to="/"
          className="text-3xl font-semibold tracking-[0.2em] text-[#F3EDE3]"
        >
          NØRTH
        </Link>

        <div className="relative z-10 max-w-lg">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#C4CEB5]">
            A Better Way to Discover
          </p>

          <h1 className="mt-6 text-5xl font-semibold leading-tight text-[#F3EDE3]">
            Find Your
            <br />
            Everyday Favorites.
          </h1>

          <p className="mt-6 max-w-md text-sm leading-7 text-[#C8C4BA]">
            Join NØRTH and discover thoughtfully curated
            products from independent stores.
          </p>
        </div>

        <p className="text-xs text-[#C8C4BA]">
          © {new Date().getFullYear()} NØRTH. All rights reserved.
        </p>

        <div className="absolute -bottom-32 -right-32 size-96 rounded-full border border-white/10" />
        <div className="absolute -bottom-20 -right-20 size-72 rounded-full border border-white/10" />
      </section>

      {/* Right Side - Registration Form */}
      <section className="flex min-h-screen items-center justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-md">

          <div className="mb-10 lg:hidden">
            <Link
              to="/"
              className="text-3xl font-semibold tracking-[0.2em] text-[#292B25]"
            >
              NØRTH
            </Link>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#66734A]">
              Join NØRTH
            </p>

            <h2 className="mt-3 text-4xl font-semibold text-[#292B25]">
              Create Account
            </h2>

            <p className="mt-3 text-sm text-[#77776F]">
              Create an account to get started.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">

            {/* Full Name */}
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-medium text-[#292B25]"
              >
                Full Name
              </label>

              <input
                id="name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                autoComplete="name"
                minLength={2}
                required
                className="w-full border border-[#DED7CB] bg-white px-4 py-3.5 text-sm outline-none transition focus:border-[#66734A]"
              />
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-[#292B25]"
              >
                Email Address
              </label>

              <input
                id="email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                autoComplete="email"
                required
                className="w-full border border-[#DED7CB] bg-white px-4 py-3.5 text-sm outline-none transition focus:border-[#66734A]"
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-[#292B25]"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Minimum 8 characters"
                  autoComplete="new-password"
                  minLength={8}
                  required
                  className="w-full border border-[#DED7CB] bg-white px-4 py-3.5 pr-12 text-sm outline-none transition focus:border-[#66734A]"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#77776F]"
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-2 block text-sm font-medium text-[#292B25]"
              >
                Confirm Password
              </label>

              <div className="relative">
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  required
                  className="w-full border border-[#DED7CB] bg-white px-4 py-3.5 pr-12 text-sm outline-none transition focus:border-[#66734A]"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#77776F]"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {/* Errors */}
            {passwordError && (
              <p className="text-sm text-[#C44D4D]" role="alert">
                {passwordError}
              </p>
            )}

            {error && (
              <p className="text-sm text-[#C44D4D]" role="alert">
                {error}
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="flex w-full items-center justify-center gap-2 bg-[#66734A] px-6 py-4 text-sm font-medium text-white transition hover:bg-[#292B25] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Creating Account...
                </>
              ) : (
                <>
                  Create Account
                  <ArrowRight size={17} />
                </>
              )}
            </button>

          </form>

          <p className="mt-7 text-center text-sm text-[#77776F]">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-[#66734A] hover:text-[#292B25]"
            >
              Sign In
            </Link>
          </p>

          <div className="mt-8 border-t border-[#DED7CB] pt-6 text-center">
            <Link
              to="/"
              className="text-xs text-[#77776F] hover:text-[#66734A]"
            >
              ← Back to Home
            </Link>
          </div>

        </div>
      </section>
    </main>
  );
}

export default RegisterPage;
