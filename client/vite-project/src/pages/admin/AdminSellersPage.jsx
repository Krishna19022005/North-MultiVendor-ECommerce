
import { useCallback, useEffect, useState } from "react";
import {
  Search,
  Store,
  Users,
  UserCheck,
  UserX,
  Eye,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  X,
  Mail,
  Phone,
  CalendarDays,
  MapPin,
  Power,
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  ExternalLink,
} from "lucide-react";

import {
  getApprovedSellers,
  getApprovedSellerDetails,
  updateSellerAccountStatus,
  updateSellerStoreStatus,
} from "../../features/admin/adminApprovedSellerApi";

// --------------------------------------------------
// Helpers
// --------------------------------------------------

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const AccountBadge = ({ isActive }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
      isActive
        ? "bg-green-50 text-green-700"
        : "bg-red-50 text-red-700"
    }`}
  >
    <span
      className={`h-1.5 w-1.5 rounded-full ${
        isActive ? "bg-green-600" : "bg-red-600"
      }`}
    />
    {isActive ? "Active" : "Inactive"}
  </span>
);

const StoreBadge = ({ status }) => {
  const styles = {
    active: "bg-green-50 text-green-700",
    suspended: "bg-red-50 text-red-700",
    inactive: "bg-gray-100 text-gray-600",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
        styles[status] || styles.inactive
      }`}
    >
      {status
        ? status.charAt(0).toUpperCase() + status.slice(1)
        : "No Store"}
    </span>
  );
};

// --------------------------------------------------
// Stat Card
// --------------------------------------------------

const StatCard = ({ title, value, icon: Icon, description }) => (
  <div className="rounded-2xl border border-[#DED7CB] bg-white p-5">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm text-[#77776F]">{title}</p>

        <h3 className="mt-2 text-2xl font-semibold text-[#292B25]">
          {value}
        </h3>

        <p className="mt-1 text-xs text-[#77776F]">
          {description}
        </p>
      </div>

      <div className="rounded-xl bg-[#F3EDE3] p-3 text-[#66734A]">
        <Icon size={21} />
      </div>
    </div>
  </div>
);

// --------------------------------------------------
// Seller Details Modal
// --------------------------------------------------

const SellerDetailsModal = ({
  seller,
  onClose,
  onAccountStatusChange,
  onStoreStatusChange,
  actionLoading,
}) => {
  if (!seller) return null;

  const store = seller.store;

  const storeStatuses = ["active", "suspended", "inactive"];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-[#292B25]">
              Seller Details
            </h2>
            <p className="mt-1 text-sm text-[#77776F]">
              Seller and store information
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-[#77776F] hover:bg-[#F3EDE3]"
            aria-label="Close details"
          >
            <X size={20} />
          </button>
        </div>

        {/* Seller information */}
        <div className="mt-6 rounded-xl bg-[#F3EDE3] p-5">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#66734A] text-xl font-semibold text-white">
              {seller.name?.charAt(0)?.toUpperCase() || "S"}
            </div>

            <div className="min-w-0">
              <h3 className="truncate text-lg font-semibold text-[#292B25]">
                {seller.name}
              </h3>

              <p className="truncate text-sm text-[#77776F]">
                {seller.email}
              </p>

              <div className="mt-2">
                <AccountBadge isActive={seller.isActive} />
              </div>
            </div>
          </div>
        </div>

        {/* Seller details */}
        <div className="mt-6">
          <h3 className="font-semibold text-[#292B25]">
            Account Information
          </h3>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="flex items-center gap-3">
              <Mail size={18} className="text-[#66734A]" />
              <div className="min-w-0">
                <p className="text-xs text-[#77776F]">Email</p>
                <p className="break-all text-sm text-[#292B25]">
                  {seller.email}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <CalendarDays size={18} className="text-[#66734A]" />
              <div>
                <p className="text-xs text-[#77776F]">Joined</p>
                <p className="text-sm text-[#292B25]">
                  {formatDate(seller.createdAt)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Store information */}
        <div className="mt-7 border-t border-[#DED7CB] pt-6">
          <h3 className="font-semibold text-[#292B25]">
            Store Information
          </h3>

          {!store ? (
            <div className="mt-4 rounded-xl bg-[#F3EDE3] p-5 text-center">
              <Store className="mx-auto text-[#77776F]" size={30} />
              <p className="mt-2 text-sm font-medium text-[#292B25]">
                No store found
              </p>
              <p className="mt-1 text-xs text-[#77776F]">
                This seller does not have an associated store.
              </p>
            </div>
          ) : (
            <>
              <div className="mt-4 overflow-hidden rounded-xl border border-[#DED7CB]">
                {store.banner && (
                  <img
                    src={store.banner}
                    alt={`${store.name} banner`}
                    className="h-32 w-full object-cover"
                  />
                )}

                <div className="flex items-center gap-4 p-4">
                  {store.logo ? (
                    <img
                      src={store.logo}
                      alt={`${store.name} logo`}
                      className="h-14 w-14 rounded-xl border border-[#DED7CB] object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#F3EDE3] text-[#66734A]">
                      <Store size={25} />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <h4 className="truncate font-semibold text-[#292B25]">
                      {store.name}
                    </h4>

                    <p className="truncate text-xs text-[#77776F]">
                      /{store.slug}
                    </p>

                    <div className="mt-2">
                      <StoreBadge status={store.status} />
                    </div>
                  </div>
                </div>

                <div className="space-y-4 border-t border-[#DED7CB] p-4">
                  <div>
                    <p className="text-xs text-[#77776F]">
                      Description
                    </p>
                    <p className="mt-1 text-sm text-[#292B25]">
                      {store.description || "No description provided"}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <Mail size={17} className="text-[#66734A]" />
                    <p className="text-sm text-[#292B25]">
                      {store.contactEmail}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <Phone size={17} className="text-[#66734A]" />
                    <p className="text-sm text-[#292B25]">
                      {store.phone}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <CalendarDays size={17} className="text-[#66734A]" />
                    <p className="text-sm text-[#292B25]">
                      Created {formatDate(store.createdAt)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Store status control */}
              <div className="mt-5">
                <label className="mb-2 block text-sm font-medium text-[#292B25]">
                  Store Status
                </label>

                <select
                  value={store.status}
                  disabled={actionLoading}
                  onChange={(event) =>
                    onStoreStatusChange(
                      seller,
                      event.target.value
                    )
                  }
                  className="w-full rounded-xl border border-[#DED7CB] bg-white px-4 py-3 text-sm outline-none focus:border-[#66734A] disabled:opacity-60"
                >
                  {storeStatuses.map((status) => (
                    <option key={status} value={status}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}
        </div>

        {/* Account action */}
        <div className="mt-6 border-t border-[#DED7CB] pt-5">
          <button
            disabled={actionLoading}
            onClick={() => onAccountStatusChange(seller)}
            className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-medium disabled:opacity-60 ${
              seller.isActive
                ? "bg-red-50 text-red-700 hover:bg-red-100"
                : "bg-[#66734A] text-white hover:bg-[#56623E]"
            }`}
          >
            {actionLoading ? (
              <LoaderCircle size={17} className="animate-spin" />
            ) : (
              <Power size={17} />
            )}

            {seller.isActive
              ? "Deactivate Seller Account"
              : "Activate Seller Account"}
          </button>
        </div>
      </div>
    </div>
  );
};

// --------------------------------------------------
// Main Page
// --------------------------------------------------

const AdminSellersPage = () => {
  const [sellers, setSellers] = useState([]);

  const [pagination, setPagination] = useState({
    totalSellers: 0,
    currentPage: 1,
    totalPages: 0,
    limit: 10,
  });

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [storeStatus, setStoreStatus] = useState("");

  const [selectedSeller, setSelectedSeller] = useState(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Fetch sellers
  const fetchSellers = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      setError("");

      const response = await getApprovedSellers({
        search,
        status,
        storeStatus,
        page: pagination.currentPage,
        limit: pagination.limit,
      });

      setSellers(response.sellers || []);

      setPagination((previous) => ({
        ...previous,
        ...(response.pagination || {}),
      }));
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to fetch sellers."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [
    search,
    status,
    storeStatus,
    pagination.currentPage,
    pagination.limit,
  ]);

  useEffect(() => {
    const timeout = setTimeout(
      () => fetchSellers(),
      search ? 350 : 0
    );

    return () => clearTimeout(timeout);
  }, [fetchSellers, search]);

  // Load individual seller
  const handleViewSeller = async (sellerId) => {
    try {
      setError("");

      const response = await getApprovedSellerDetails(sellerId);
      setSelectedSeller(response.seller);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load seller details."
      );
    }
  };

  // Update account status
  const handleAccountStatusChange = async (seller) => {
    const nextStatus = !seller.isActive;

    const confirmed = window.confirm(
      `Are you sure you want to ${
        nextStatus ? "activate" : "deactivate"
      } ${seller.name}'s account?`
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);
      setError("");
      setSuccessMessage("");

      await updateSellerAccountStatus(
        seller._id,
        nextStatus
      );

      setSellers((previous) =>
        previous.map((item) =>
          item._id === seller._id
            ? { ...item, isActive: nextStatus }
            : item
        )
      );

      setSelectedSeller((previous) =>
        previous?._id === seller._id
          ? { ...previous, isActive: nextStatus }
          : previous
      );

      setSuccessMessage(
        `${seller.name}'s account has been ${
          nextStatus ? "activated" : "deactivated"
        }.`
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update seller account."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // Update store status
  const handleStoreStatusChange = async (seller, nextStatus) => {
    if (!seller.store || seller.store.status === nextStatus) return;

    const confirmed = window.confirm(
      `Change ${seller.store.name}'s status to ${nextStatus}?`
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);
      setError("");
      setSuccessMessage("");

      const response = await updateSellerStoreStatus(
        seller._id,
        nextStatus
      );

      const updatedStore = response.store;

      setSellers((previous) =>
        previous.map((item) =>
          item._id === seller._id
            ? { ...item, store: updatedStore }
            : item
        )
      );

      setSelectedSeller((previous) =>
        previous?._id === seller._id
          ? { ...previous, store: updatedStore }
          : previous
      );

      setSuccessMessage(
        `${updatedStore.name} is now ${nextStatus}.`
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update store status."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleFilterChange = (setter) => (event) => {
    setter(event.target.value);

    setPagination((previous) => ({
      ...previous,
      currentPage: 1,
    }));
  };

  const changePage = (page) => {
    if (page < 1 || page > pagination.totalPages) return;

    setPagination((previous) => ({
      ...previous,
      currentPage: page,
    }));
  };

  // Current-page statistics
  const activeCount = sellers.filter(
    (seller) => seller.isActive
  ).length;

  const inactiveCount = sellers.filter(
    (seller) => !seller.isActive
  ).length;

  const storesCount = sellers.filter(
    (seller) => seller.store
  ).length;

  return (
    <div className="min-h-screen space-y-7 bg-[#F3EDE3] p-4 md:p-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-[#77776F]">
            Administration / Sellers
          </p>

          <h1 className="mt-2 text-2xl font-semibold text-[#292B25] md:text-3xl">
            Seller Management
          </h1>

          <p className="mt-2 text-sm text-[#77776F]">
            Manage approved sellers and their stores.
          </p>
        </div>

        <button
          onClick={() => fetchSellers(false)}
          disabled={refreshing}
          className="flex items-center justify-center gap-2 rounded-xl border border-[#DED7CB] bg-white px-4 py-3 text-sm font-medium text-[#292B25] hover:bg-[#FAF8F4] disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Alerts */}
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {successMessage && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <span className="flex items-center gap-2">
            <CheckCircle2 size={18} />
            {successMessage}
          </span>

          <button
            onClick={() => setSuccessMessage("")}
            aria-label="Dismiss message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Sellers"
          value={pagination.totalSellers}
          icon={Users}
          description="Matching sellers"
        />

        <StatCard
          title="Active Accounts"
          value={activeCount}
          icon={UserCheck}
          description="On current page"
        />

        <StatCard
          title="Inactive Accounts"
          value={inactiveCount}
          icon={UserX}
          description="On current page"
        />

        <StatCard
          title="Stores"
          value={storesCount}
          icon={Store}
          description="On current page"
        />
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-[#DED7CB] bg-white p-4">
        <div className="grid gap-3 lg:grid-cols-[1fr_190px_190px]">
          <div className="relative">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#77776F]"
            />

            <input
              type="text"
              value={search}
              onChange={handleFilterChange(setSearch)}
              placeholder="Search seller name or email..."
              className="w-full rounded-xl border border-[#DED7CB] py-3 pl-11 pr-4 text-sm outline-none focus:border-[#66734A]"
            />
          </div>

          <select
            value={status}
            onChange={handleFilterChange(setStatus)}
            className="rounded-xl border border-[#DED7CB] bg-white px-4 py-3 text-sm outline-none focus:border-[#66734A]"
          >
            <option value="">All Account Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <select
            value={storeStatus}
            onChange={handleFilterChange(setStoreStatus)}
            className="rounded-xl border border-[#DED7CB] bg-white px-4 py-3 text-sm outline-none focus:border-[#66734A]"
          >
            <option value="">All Store Statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Seller Table */}
      <div className="overflow-hidden rounded-2xl border border-[#DED7CB] bg-white">
        <div className="border-b border-[#DED7CB] px-5 py-4">
          <h2 className="font-semibold text-[#292B25]">
            Approved Sellers
          </h2>

          <p className="mt-1 text-xs text-[#77776F]">
            {pagination.totalSellers} matching sellers
          </p>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <LoaderCircle
              size={32}
              className="animate-spin text-[#66734A]"
            />
          </div>
        ) : sellers.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-4 text-center">
            <Store size={36} className="text-[#B7B1A5]" />

            <h3 className="mt-4 font-semibold text-[#292B25]">
              No sellers found
            </h3>

            <p className="mt-1 text-sm text-[#77776F]">
              Try changing your filters or search.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-[#FAF8F4]">
                  <tr className="text-xs uppercase tracking-wide text-[#77776F]">
                    <th className="px-5 py-4 font-medium">Seller</th>
                    <th className="px-5 py-4 font-medium">Store</th>
                    <th className="px-5 py-4 font-medium">Account</th>
                    <th className="px-5 py-4 font-medium">Store Status</th>
                    <th className="px-5 py-4 font-medium">Joined</th>
                    <th className="px-5 py-4 text-right font-medium">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#EEE9E0]">
                  {sellers.map((seller) => (
                    <tr
                      key={seller._id}
                      className="transition hover:bg-[#FAF8F4]"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F3EDE3] font-semibold text-[#66734A]">
                            {seller.name?.charAt(0)?.toUpperCase() || "S"}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-[#292B25]">
                              {seller.name}
                            </p>

                            <p className="truncate text-xs text-[#77776F]">
                              {seller.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-[#292B25]">
                          {seller.store?.name || "No Store"}
                        </p>
                        {seller.store && (
                          <p className="text-xs text-[#77776F]">
                            /{seller.store.slug}
                          </p>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <AccountBadge isActive={seller.isActive} />
                      </td>

                      <td className="px-5 py-4">
                        <StoreBadge status={seller.store?.status} />
                      </td>

                      <td className="px-5 py-4 text-sm text-[#77776F]">
                        {formatDate(seller.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end">
                          <button
                            onClick={() =>
                              handleViewSeller(seller._id)
                            }
                            className="flex items-center gap-2 rounded-lg border border-[#DED7CB] px-3 py-2 text-xs font-medium text-[#292B25] hover:bg-[#F3EDE3]"
                          >
                            <Eye size={15} />
                            View
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col items-center justify-between gap-4 border-t border-[#DED7CB] px-5 py-4 sm:flex-row">
              <p className="text-xs text-[#77776F]">
                Page {pagination.currentPage} of{" "}
                {Math.max(pagination.totalPages, 1)}
              </p>

              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    changePage(pagination.currentPage - 1)
                  }
                  disabled={pagination.currentPage <= 1}
                  className="rounded-lg border border-[#DED7CB] p-2 hover:bg-[#F3EDE3] disabled:opacity-40"
                  aria-label="Previous page"
                >
                  <ChevronLeft size={18} />
                </button>

                <button
                  onClick={() =>
                    changePage(pagination.currentPage + 1)
                  }
                  disabled={
                    pagination.currentPage >= pagination.totalPages
                  }
                  className="rounded-lg border border-[#DED7CB] p-2 hover:bg-[#F3EDE3] disabled:opacity-40"
                  aria-label="Next page"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Details modal */}
      {selectedSeller && (
        <SellerDetailsModal
          seller={selectedSeller}
          onClose={() => setSelectedSeller(null)}
          onAccountStatusChange={handleAccountStatusChange}
          onStoreStatusChange={handleStoreStatusChange}
          actionLoading={actionLoading}
        />
      )}
    </div>
  );
};

export default AdminSellersPage;
