
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Store,
  Clock3,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Send,
  AlertCircle,
} from "lucide-react";

import {
  getSellerApplicationStatus,
  submitSellerApplication,
} from "../../features/stores/sellerApplicationApi";

const initialForm = {
  storeName: "",
  storeDescription: "",
  contactEmail: "",
  phone: "",
  businessType: "individual",
};

const BecomeSellerPage = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchApplicationStatus = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getSellerApplicationStatus();

      const currentApplication =
        response.application ||
        response.sellerApplication ||
        response.data?.application ||
        null;

      setApplication(currentApplication);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to check your application status."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplicationStatus();
  }, [fetchApplicationStatus]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const cleanedForm = {
      storeName: form.storeName.trim(),
      storeDescription: form.storeDescription.trim(),
      contactEmail: form.contactEmail.trim(),
      phone: form.phone.trim(),
      businessType: form.businessType,
    };

    if (
      !cleanedForm.storeName ||
      !cleanedForm.storeDescription ||
      !cleanedForm.contactEmail ||
      !cleanedForm.phone
    ) {
      setError("Please complete all fields.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await submitSellerApplication(cleanedForm);

      setSuccess(
        response.message || "Your seller application was submitted."
      );

      await fetchApplicationStatus();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to submit your application."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[55vh] items-center justify-center">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#DED7CB] border-t-[#66734A]" />
      </div>
    );
  }

  const status = application?.status?.toLowerCase();

  return (
    <main className="min-h-[70vh] bg-[#F3EDE3] px-4 py-12 sm:px-6 lg:py-16">
      <div className="mx-auto max-w-5xl">
        <div className="grid overflow-hidden rounded-2xl border border-[#DED7CB] bg-white shadow-sm lg:grid-cols-[0.85fr_1.15fr]">
          {/* Intro panel */}
          <section className="flex flex-col justify-between bg-[#292B25] p-7 text-white sm:p-10">
            <div>
              <div className="mb-8 flex h-12 w-12 items-center justify-center rounded-xl bg-white/10">
                <Store size={24} />
              </div>

              <p className="text-sm font-medium uppercase tracking-[0.18em] text-[#C8D0B8]">
                North Marketplace
              </p>

              <h1 className="mt-4 text-3xl font-semibold leading-tight sm:text-4xl">
                Start selling with North.
              </h1>

              <p className="mt-4 text-sm leading-7 text-white/70">
                Bring your products to a wider audience. Apply to open your
                store and manage your products, orders, and earnings from
                one place.
              </p>
            </div>

            <div className="mt-12 space-y-5">
              <IntroStep
                number="01"
                title="Submit your application"
                description="Tell us about your store and business."
              />

              <IntroStep
                number="02"
                title="Application review"
                description="Our admin team reviews your application."
              />

              <IntroStep
                number="03"
                title="Open your store"
                description="Once approved, access your seller dashboard."
                last
              />
            </div>
          </section>

          {/* Form/status panel */}
          <section className="p-6 sm:p-10">
            {error && (
              <div className="mb-5 flex gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            {success && (
              <div className="mb-5 flex gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
                <p>{success}</p>
              </div>
            )}

            {status === "pending" && (
              <ApplicationStatus
                status="pending"
                application={application}
              />
            )}

            {status === "approved" && (
              <ApplicationStatus
                status="approved"
                application={application}
                onContinue={() => navigate("/seller")}
              />
            )}

            {status === "rejected" && (
              <ApplicationStatus
                status="rejected"
                application={application}
              />
            )}

            {!application && (
              <>
                <div className="mb-7">
                  <h2 className="text-2xl font-semibold text-[#292B25]">
                    Seller application
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-[#77776F]">
                    Fill in your store details to apply for a seller
                    account.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <FormField label="Store name" required>
                    <input
                      name="storeName"
                      value={form.storeName}
                      onChange={handleChange}
                      placeholder="Enter your store name"
                      maxLength={100}
                      required
                      className="seller-form-input"
                    />
                  </FormField>

                  <FormField label="Store description" required>
                    <textarea
                      name="storeDescription"
                      value={form.storeDescription}
                      onChange={handleChange}
                      placeholder="Tell us about your store and products"
                      rows={4}
                      maxLength={1000}
                      required
                      className="seller-form-input resize-y"
                    />
                    <p className="mt-1 text-right text-xs text-[#77776F]">
                      {form.storeDescription.length}/1000
                    </p>
                  </FormField>

                  <FormField label="Contact email" required>
                    <input
                      type="email"
                      name="contactEmail"
                      value={form.contactEmail}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      required
                      className="seller-form-input"
                    />
                  </FormField>

                  <FormField label="Phone number" required>
                    <input
                      type="tel"
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="Enter your contact number"
                      required
                      className="seller-form-input"
                    />
                  </FormField>

                  <FormField label="Business type" required>
                    <div className="grid grid-cols-2 gap-3">
                      <BusinessTypeOption
                        value="individual"
                        selected={form.businessType === "individual"}
                        onChange={handleChange}
                        title="Individual"
                        description="Selling as an individual"
                      />

                      <BusinessTypeOption
                        value="business"
                        selected={form.businessType === "business"}
                        onChange={handleChange}
                        title="Business"
                        description="Selling as a registered business"
                      />
                    </div>
                  </FormField>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#66734A] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#56623D] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? "Submitting..." : "Submit application"}
                    <Send size={16} />
                  </button>

                  <p className="text-center text-xs leading-5 text-[#77776F]">
                    By submitting, you confirm that the information
                    provided is accurate.
                  </p>
                </form>
              </>
            )}
          </section>
        </div>
      </div>

      <style>{`
        .seller-form-input {
          width: 100%;
          border: 1px solid #DED7CB;
          border-radius: 8px;
          padding: 11px 12px;
          color: #292B25;
          font-size: 14px;
          outline: none;
          background: white;
          transition: border-color 150ms ease;
        }

        .seller-form-input:focus {
          border-color: #66734A;
        }

        .seller-form-input::placeholder {
          color: #A7A397;
        }
      `}</style>
    </main>
  );
};

const FormField = ({ label, required, children }) => (
  <div>
    <label className="mb-2 block text-sm font-medium text-[#292B25]">
      {label}
      {required && <span className="ml-1 text-red-500">*</span>}
    </label>
    {children}
  </div>
);

const BusinessTypeOption = ({
  value,
  selected,
  onChange,
  title,
  description,
}) => (
  <label
    className={`cursor-pointer rounded-lg border p-3 transition ${
      selected
        ? "border-[#66734A] bg-[#F5F7F0]"
        : "border-[#DED7CB] hover:bg-[#FCFBF8]"
    }`}
  >
    <input
      type="radio"
      name="businessType"
      value={value}
      checked={selected}
      onChange={onChange}
      className="sr-only"
    />

    <span className="block text-sm font-medium text-[#292B25]">
      {title}
    </span>

    <span className="mt-1 block text-xs text-[#77776F]">
      {description}
    </span>
  </label>
);

const IntroStep = ({ number, title, description, last }) => (
  <div className="flex gap-3">
    <div className="flex flex-col items-center">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/20 text-xs font-semibold">
        {number}
      </div>
      {!last && <div className="mt-1 min-h-7 w-px flex-1 bg-white/20" />}
    </div>

    <div className="pb-5">
      <p className="text-sm font-medium">{title}</p>
      <p className="mt-1 text-xs leading-5 text-white/60">
        {description}
      </p>
    </div>
  </div>
);

const ApplicationStatus = ({ status, application, onContinue }) => {
  const configurations = {
    pending: {
      icon: Clock3,
      title: "Application under review",
      description:
        "Your application has been submitted and is waiting for admin review.",
      iconClass: "bg-amber-50 text-amber-700",
      badgeClass: "bg-amber-50 text-amber-700",
    },
    approved: {
      icon: CheckCircle2,
      title: "Congratulations! You're approved.",
      description:
        "Your seller application has been approved. You can now access your seller dashboard.",
      iconClass: "bg-green-50 text-green-700",
      badgeClass: "bg-green-50 text-green-700",
    },
    rejected: {
      icon: XCircle,
      title: "Application not approved",
      description:
        "Your seller application was not approved.",
      iconClass: "bg-red-50 text-red-700",
      badgeClass: "bg-red-50 text-red-700",
    },
  };

  const config = configurations[status];
  const Icon = config.icon;

  return (
    <div>
      <div className={`mb-5 flex h-14 w-14 items-center justify-center rounded-xl ${config.iconClass}`}>
        <Icon size={27} />
      </div>

      <span className={`rounded-full px-3 py-1 text-xs font-medium ${config.badgeClass}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>

      <h2 className="mt-5 text-2xl font-semibold text-[#292B25]">
        {config.title}
      </h2>

      <p className="mt-2 text-sm leading-6 text-[#77776F]">
        {config.description}
      </p>

      <div className="mt-7 rounded-lg border border-[#DED7CB] bg-[#FCFBF8] p-4">
        <p className="text-xs text-[#77776F]">Store name</p>
        <p className="mt-1 font-medium text-[#292B25]">
          {application?.storeName || "—"}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-[#77776F]">Business type</p>
            <p className="mt-1 text-sm font-medium capitalize text-[#292B25]">
              {application?.businessType || "—"}
            </p>
          </div>

          <div>
            <p className="text-xs text-[#77776F]">Submitted</p>
            <p className="mt-1 text-sm font-medium text-[#292B25]">
              {application?.createdAt
                ? new Date(application.createdAt).toLocaleDateString("en-IN")
                : "—"}
            </p>
          </div>
        </div>

        {status === "rejected" && application?.rejectionReason && (
          <div className="mt-4 border-t border-[#DED7CB] pt-4">
            <p className="text-xs font-medium text-red-700">
              Reason for rejection
            </p>
            <p className="mt-1 text-sm leading-6 text-[#77776F]">
              {application.rejectionReason}
            </p>
          </div>
        )}
      </div>

      {status === "approved" && (
        <button
          type="button"
          onClick={onContinue}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-[#66734A] px-5 py-3 text-sm font-medium text-white hover:bg-[#56623D]"
        >
          Go to seller dashboard
          <ArrowRight size={17} />
        </button>
      )}

      {status === "pending" && (
        <p className="mt-5 text-sm leading-6 text-[#77776F]">
          You can return to this page later to check for an update.
        </p>
      )}
    </div>
  );
};

export default BecomeSellerPage;
