
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Eye, EyeOff, ArrowRight, Loader2 } from "lucide-react";

import { login, clearAuthError } from "../../features/auth/authSlice";

function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { isLoading, error } = useSelector((state) => state.auth);

  const handleChange = (e) => {
    dispatch(clearAuthError());

    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await dispatch(login(formData)).unwrap();
      navigate("/");
    } catch (error) {
      // Error is displayed from Redux state.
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
            Thoughtfully Curated Living
          </p>

          <h1 className="mt-6 text-5xl font-semibold leading-tight text-[#F3EDE3]">
            Good Things.
            <br />
            Thoughtfully Found.
          </h1>

          <p className="mt-6 max-w-md text-sm leading-7 text-[#C8C4BA]">
            Discover products from independent stores and
            bring thoughtfully selected essentials into
            your everyday life.
          </p>
        </div>

        <p className="text-xs text-[#C8C4BA]">
          © {new Date().getFullYear()} NØRTH. All rights reserved.
        </p>

        <div className="absolute -bottom-32 -right-32 size-96 rounded-full border border-white/10" />
        <div className="absolute -bottom-20 -right-20 size-72 rounded-full border border-white/10" />
      </section>

      {/* Right Side - Login Form */}
      <section className="flex min-h-screen items-center justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-md">
          <div className="mb-12 lg:hidden">
            <Link
              to="/"
              className="text-3xl font-semibold tracking-[0.2em] text-[#292B25]"
            >
              NØRTH
            </Link>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#66734A]">
              Welcome Back
            </p>

            <h2 className="mt-3 text-4xl font-semibold text-[#292B25]">
              Sign In
            </h2>

            <p className="mt-3 text-sm text-[#77776F]">
              Enter your details to access your account.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-10 space-y-6">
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
              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="text-sm font-medium text-[#292B25]"
                >
                  Password
                </label>

                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-[#66734A] hover:text-[#292B25]"
                >
                  Forgot Password?
                </Link>
              </div>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="w-full border border-[#DED7CB] bg-white px-4 py-3.5 pr-12 text-sm outline-none transition focus:border-[#66734A]"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#77776F]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {/* Backend Error */}
            {error && (
              <div
                role="alert"
                className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
              >
                {error}
              </div>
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
                  Signing In...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-[#77776F]">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="font-semibold text-[#66734A] hover:text-[#292B25]"
            >
              Create Account
            </Link>
          </p>

          <div className="mt-10 border-t border-[#DED7CB] pt-6 text-center">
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

export default LoginPage;
