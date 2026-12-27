
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Store,
  UserRound,
  Mail,
  Phone,
  CalendarDays,
  CheckCircle2,
  XCircle,
  Clock3,
  Eye,
  ShieldCheck,
  X,
  AlertCircle,
  FileText,
} from "lucide-react";

import {
  getSellerApplications,
  reviewSellerApplication,
} from "../../features/admin/adminSellerApi";

const statusStyles = {
  pending: "bg-amber-50 text-amber-700",
  approved: "bg-green-50 text-green-700",
  rejected: "bg-red-50 text-red-700",
};

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

function AdminSellerApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [activeStatus, setActiveStatus] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedApplication, setSelectedApplication] = useState(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [rejectionReason, setRejectionReason] = useState("");
  const [showRejectForm, setShowRejectForm] = useState(false);

  const fetchApplications = useCallback(
    async (showLoader = true) => {
      try {
        if (showLoader) {
          setLoading(true);
        } else {
          setRefreshing(true);
        }

        setError("");

        const response = await getSellerApplications(
          activeStatus === "all" ? "" : activeStatus
        );

        setApplications(response.applications || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to fetch seller applications."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [activeStatus]
  );

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const filteredApplications = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) return applications;

    return applications.filter((application) => {
      const applicantName = application.user?.name || "";
      const applicantEmail = application.user?.email || "";
      const storeName = application.storeName || "";

      return (
        applicantName.toLowerCase().includes(query) ||
        applicantEmail.toLowerCase().includes(query) ||
        storeName.toLowerCase().includes(query)
      );
    });
  }, [applications, searchQuery]);

  const closeDetails = () => {
    if (actionLoading) return;

    setSelectedApplication(null);
    setShowRejectForm(false);
    setRejectionReason("");
    setActionError("");
  };

  const handleReview = async (status) => {
    if (!selectedApplication?._id) return;

    if (status === "rejected" && !rejectionReason.trim()) {
      setActionError("Please provide a rejection reason.");
      return;
    }

    try {
      setActionLoading(true);
      setActionError("");
      setSuccessMessage("");

      const payload =
        status === "rejected"
          ? {
              status,
              rejectionReason: rejectionReason.trim(),
            }
          : { status };

      const response = await reviewSellerApplication(
        selectedApplication._id,
        payload
      );

      setSuccessMessage(
        response.message ||
          `Seller application ${status} successfully.`
      );

      setApplications((previous) =>
        previous.map((application) =>
          application._id === selectedApplication._id
            ? {
                ...application,
                ...response.application,
                user: application.user,
                reviewedBy: response.application?.reviewedBy ||
                  application.reviewedBy,
              }
            : application
        )
      );

      setSelectedApplication((previous) =>
        previous
          ? {
              ...previous,
              ...response.application,
              user: previous.user,
            }
          : null
      );

      setShowRejectForm(false);
      setRejectionReason("");

      // If the active filter no longer includes this application,
      // remove it from the current list.
      if (
        activeStatus !== "all" &&
        activeStatus !== status
      ) {
        setApplications((previous) =>
          previous.filter(
            (application) =>
              application._id !== selectedApplication._id
          )
        );

        setSelectedApplication(null);
      }
    } catch (err) {
      setActionError(
        err.response?.data?.message ||
          "Unable to review this application."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const statusCounts = useMemo(
    () => ({
      all: applications.length,
      pending: applications.filter(
        (item) => item.status === "pending"
      ).length,
      approved: applications.filter(
        (item) => item.status === "approved"
      ).length,
      rejected: applications.filter(
        (item) => item.status === "rejected"
      ).length,
    }),
    [applications]
  );

  const filters = [
    { label: "All applications", value: "all" },
    { label: "Pending", value: "pending" },
    { label: "Approved", value: "approved" },
    { label: "Rejected", value: "rejected" },
  ];

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-1 text-sm text-[#77776F]">
            Administration / Seller Applications
          </p>

          <h1 className="text-2xl font-semibold text-[#292B25]">
            Seller Applications
          </h1>

          <p className="mt-1 text-sm text-[#77776F]">
            Review and manage requests to join the NØRTH marketplace.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchApplications(false)}
          disabled={refreshing || loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#DED7CB] bg-white px-4 py-2.5 text-sm font-medium text-[#292B25] hover:bg-[#F3EDE3] disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Success message */}
      {successMessage && (
        <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          <CheckCircle2 size={18} />
          {successMessage}
          <button
            type="button"
            onClick={() => setSuccessMessage("")}
            className="ml-auto"
            aria-label="Dismiss message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Summary cards */}
      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {[
          {
            label: "All applications",
            value: statusCounts.all,
            icon: FileText,
            color: "text-[#66734A] bg-[#F3EDE3]",
          },
          {
            label: "Pending",
            value: statusCounts.pending,
            icon: Clock3,
            color: "text-amber-700 bg-amber-50",
          },
          {
            label: "Approved",
            value: statusCounts.approved,
            icon: CheckCircle2,
            color: "text-green-700 bg-green-50",
          },
          {
            label: "Rejected",
            value: statusCounts.rejected,
            icon: XCircle,
            color: "text-red-700 bg-red-50",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-xl border border-[#DED7CB] bg-white p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm text-[#77776F]">
                  {item.label}
                </p>

                <div className={`rounded-lg p-2 ${item.color}`}>
                  <Icon size={18} />
                </div>
              </div>

              <p className="mt-4 text-2xl font-semibold text-[#292B25]">
                {item.value}
              </p>
            </div>
          );
        })}
      </section>

      {/* Search and filters */}
      <section className="rounded-xl border border-[#DED7CB] bg-white p-4">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap gap-2">
            {filters.map((filter) => (
              <button
                key={filter.value}
                type="button"
                onClick={() => setActiveStatus(filter.value)}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                  activeStatus === filter.value
                    ? "bg-[#66734A] text-white"
                    : "bg-[#F8F6F1] text-[#77776F] hover:bg-[#F3EDE3]"
                }`}
              >
                {filter.label}
                <span className="ml-2 opacity-75">
                  {statusCounts[filter.value]}
                </span>
              </button>
            ))}
          </div>

          <div className="flex w-full items-center gap-2 rounded-lg border border-[#DED7CB] px-3 py-2 xl:max-w-sm">
            <Search size={18} className="text-[#77776F]" />

            <input
              type="text"
              value={searchQuery}
              onChange={(event) =>
                setSearchQuery(event.target.value)
              }
              placeholder="Search applicant or store..."
              className="w-full bg-transparent text-sm outline-none placeholder:text-[#A7A397]"
            />
          </div>
        </div>
      </section>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-medium">
              Unable to load applications
            </p>
            <p className="mt-1">{error}</p>
            <button
              type="button"
              onClick={() => fetchApplications()}
              className="mt-2 font-semibold underline"
            >
              Try again
            </button>
          </div>
        </div>
      )}

      {/* Applications */}
      <section className="overflow-hidden rounded-xl border border-[#DED7CB] bg-white">
        <div className="flex items-center justify-between border-b border-[#DED7CB] px-5 py-4">
          <div>
            <h2 className="font-semibold text-[#292B25]">
              Applications
            </h2>
            <p className="mt-1 text-xs text-[#77776F]">
              {filteredApplications.length} applications found
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#DED7CB] border-t-[#66734A]" />
          </div>
        ) : filteredApplications.length === 0 ? (
          <div className="py-16 text-center">
            <Store
              size={34}
              className="mx-auto text-[#A7A397]"
            />

            <h3 className="mt-3 font-medium text-[#292B25]">
              No applications found
            </h3>

            <p className="mt-1 text-sm text-[#77776F]">
              Try changing the filter or search query.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#EAE5DC]">
            {filteredApplications.map((application) => (
              <div
                key={application._id}
                className="flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center"
              >
                <div className="flex min-w-0 items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F3EDE3] text-[#66734A]">
                    <Store size={22} />
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-[#292B25]">
                        {application.storeName}
                      </h3>

                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${
                          statusStyles[application.status] ||
                          "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {application.status}
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-[#77776F]">
                      {application.user?.name || "Unknown applicant"}
                    </p>

                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#77776F]">
                      <span className="inline-flex items-center gap-1">
                        <Mail size={13} />
                        {application.contactEmail}
                      </span>

                      <span className="inline-flex items-center gap-1">
                        <CalendarDays size={13} />
                        Submitted {formatDate(application.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedApplication(application);
                      setShowRejectForm(false);
                      setRejectionReason("");
                      setActionError("");
                    }}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#DED7CB] px-4 py-2.5 text-sm font-medium text-[#292B25] hover:bg-[#F3EDE3]"
                  >
                    <Eye size={16} />
                    View details
                  </button>

                  {application.status === "pending" && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedApplication(application);
                        setShowRejectForm(false);
                        setRejectionReason("");
                        setActionError("");
                      }}
                      className="rounded-lg bg-[#66734A] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#56623D]"
                    >
                      Review
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Application details modal */}
      {selectedApplication && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeDetails();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="application-modal-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
          >
            {/* Modal header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#DED7CB] bg-white px-6 py-5">
              <div>
                <h2
                  id="application-modal-title"
                  className="text-lg font-semibold text-[#292B25]"
                >
                  Application details
                </h2>
                <p className="mt-1 text-xs text-[#77776F]">
                  Review the applicant's information.
                </p>
              </div>

              <button
                type="button"
                onClick={closeDetails}
                disabled={actionLoading}
                className="rounded-lg p-2 text-[#77776F] hover:bg-[#F3EDE3]"
                aria-label="Close details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6 p-6">
              {/* Store information */}
              <div>
                <div className="mb-4 flex items-center gap-2">
                  <Store size={18} className="text-[#66734A]" />
                  <h3 className="font-semibold text-[#292B25]">
                    Store information
                  </h3>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <DetailField
                    label="Store name"
                    value={selectedApplication.storeName}
                  />

                  <DetailField
                    label="Business type"
                    value={selectedApplication.businessType}
                    capitalize
                  />

                  <DetailField
                    label="Contact email"
                    value={selectedApplication.contactEmail}
                  />

                  <DetailField
                    label="Phone number"
                    value={selectedApplication.phone}
                  />
                </div>

                <div className="mt-4">
                  <DetailField
                    label="Store description"
                    value={selectedApplication.storeDescription}
                    multiline
                  />
                </div>
              </div>

              <div className="border-t border-[#EAE5DC]" />

              {/* Applicant information */}
              <div>
                <div className="mb-4 flex items-center gap-2">
                  <UserRound size={18} className="text-[#66734A]" />
                  <h3 className="font-semibold text-[#292B25]">
                    Applicant information
                  </h3>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <DetailField
                    label="Applicant name"
                    value={selectedApplication.user?.name}
                  />

                  <DetailField
                    label="Account email"
                    value={selectedApplication.user?.email}
                  />
                </div>
              </div>

              <div className="border-t border-[#EAE5DC]" />

              {/* Application status */}
              <div>
                <div className="mb-4 flex items-center gap-2">
                  <ShieldCheck
                    size={18}
                    className="text-[#66734A]"
                  />
                  <h3 className="font-semibold text-[#292B25]">
                    Application status
                  </h3>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <DetailField
                    label="Submitted"
                    value={formatDate(selectedApplication.createdAt)}
                  />

                  <DetailField
                    label="Current status"
                    value={selectedApplication.status}
                    capitalize
                  />

                  {selectedApplication.reviewedAt && (
                    <DetailField
                      label="Reviewed on"
                      value={formatDate(selectedApplication.reviewedAt)}
                    />
                  )}

                  {selectedApplication.reviewedBy && (
                    <DetailField
                      label="Reviewed by"
                      value={
                        selectedApplication.reviewedBy.name ||
                        selectedApplication.reviewedBy.email
                      }
                    />
                  )}
                </div>

                {selectedApplication.rejectionReason && (
                  <div className="mt-4 rounded-lg bg-red-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-red-700">
                      Rejection reason
                    </p>
                    <p className="mt-2 text-sm text-red-700">
                      {selectedApplication.rejectionReason}
                    </p>
                  </div>
                )}
              </div>

              {/* Review errors */}
              {actionError && (
                <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />
                  {actionError}
                </div>
              )}

              {/* Rejection form */}
              {showRejectForm &&
                selectedApplication.status === "pending" && (
                  <div className="rounded-xl border border-red-200 bg-red-50/50 p-4">
                    <label className="text-sm font-semibold text-[#292B25]">
                      Rejection reason
                    </label>

                    <p className="mt-1 text-xs text-[#77776F]">
                      Provide a clear reason for rejecting this application.
                    </p>

                    <textarea
                      rows={4}
                      value={rejectionReason}
                      onChange={(event) =>
                        setRejectionReason(event.target.value)
                      }
                      placeholder="Enter the reason for rejection..."
                      className="mt-3 w-full resize-y rounded-lg border border-[#DED7CB] bg-white p-3 text-sm outline-none focus:border-[#66734A]"
                    />

                    <div className="mt-3 flex flex-wrap justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setShowRejectForm(false);
                          setRejectionReason("");
                          setActionError("");
                        }}
                        disabled={actionLoading}
                        className="rounded-lg border border-[#DED7CB] bg-white px-4 py-2 text-sm"
                      >
                        Cancel
                      </button>

                      <button
                        type="button"
                        onClick={() => handleReview("rejected")}
                        disabled={
                          actionLoading || !rejectionReason.trim()
                        }
                        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        {actionLoading
                          ? "Submitting..."
                          : "Confirm rejection"}
                      </button>
                    </div>
                  </div>
                )}

              {/* Review actions */}
              {selectedApplication.status === "pending" &&
                !showRejectForm && (
                  <div className="flex flex-col-reverse gap-3 border-t border-[#EAE5DC] pt-5 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      onClick={() => setShowRejectForm(true)}
                      disabled={actionLoading}
                      className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 px-5 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"
                    >
                      <XCircle size={17} />
                      Reject application
                    </button>

                    <button
                      type="button"
                      onClick={() => handleReview("approved")}
                      disabled={actionLoading}
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#66734A] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#56623D] disabled:opacity-50"
                    >
                      <CheckCircle2 size={17} />
                      {actionLoading
                        ? "Processing..."
                        : "Approve application"}
                    </button>
                  </div>
                )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DetailField({
  label,
  value,
  capitalize = false,
  multiline = false,
}) {
  return (
    <div>
      <p className="text-xs font-medium text-[#77776F]">
        {label}
      </p>

      <p
        className={`mt-1 break-words text-sm text-[#292B25] ${
          capitalize ? "capitalize" : ""
        } ${multiline ? "whitespace-pre-wrap" : ""}`}
      >
        {value || "—"}
      </p>
    </div>
  );
}

export default AdminSellerApplicationsPage;
