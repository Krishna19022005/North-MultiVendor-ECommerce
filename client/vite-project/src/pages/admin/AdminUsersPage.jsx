
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Users,
  UserCheck,
  UserX,
  ShieldCheck,
  Eye,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  X,
  Mail,
  CalendarDays,
  Shield,
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  Power,
} from "lucide-react";

import {
  getAdminUsers,
  getAdminUserDetails,
  updateAdminUserStatus,
} from "../../features/admin/adminUserApi";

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

const getRoleLabel = (roles = []) => {
  if (roles.includes("superadmin")) return "Super Admin";
  if (roles.includes("seller")) return "Seller";
  return "Customer";
};

const roleStyles = {
  customer: "bg-blue-50 text-blue-700",
  seller: "bg-purple-50 text-purple-700",
  superadmin: "bg-amber-50 text-amber-700",
};

const RoleBadge = ({ roles = [] }) => {
  const role = roles.includes("superadmin")
    ? "superadmin"
    : roles.includes("seller")
      ? "seller"
      : "customer";

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
        roleStyles[role]
      }`}
    >
      {getRoleLabel(roles)}
    </span>
  );
};

const StatusBadge = ({ isActive }) => (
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

// --------------------------------------------------
// Reusable stat card
// --------------------------------------------------

const StatCard = ({ title, value, icon: Icon, description }) => (
  <div className="rounded-2xl border border-[#DED7CB] bg-white p-5">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm text-[#77776F]">{title}</p>
        <h3 className="mt-2 text-2xl font-semibold text-[#292B25]">
          {value}
        </h3>
        <p className="mt-1 text-xs text-[#77776F]">{description}</p>
      </div>

      <div className="rounded-xl bg-[#F3EDE3] p-3 text-[#66734A]">
        <Icon size={21} />
      </div>
    </div>
  </div>
);

// --------------------------------------------------
// User details modal
// --------------------------------------------------

const UserDetailsModal = ({
  user,
  onClose,
  onToggleStatus,
  actionLoading,
}) => {
  if (!user) return null;

  const isSuperAdmin = user.roles?.includes("superadmin");

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-[#292B25]">
              User Details
            </h2>
            <p className="mt-1 text-sm text-[#77776F]">
              Account information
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

        <div className="mt-6 flex items-center gap-4 rounded-xl bg-[#F3EDE3] p-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#66734A] text-xl font-semibold text-white">
            {user.name?.charAt(0)?.toUpperCase() || "U"}
          </div>

          <div className="min-w-0">
            <h3 className="truncate font-semibold text-[#292B25]">
              {user.name}
            </h3>
            <p className="truncate text-sm text-[#77776F]">
              {user.email}
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          <div className="flex items-center gap-3">
            <Mail className="text-[#66734A]" size={19} />
            <div>
              <p className="text-xs text-[#77776F]">Email Address</p>
              <p className="text-sm font-medium text-[#292B25]">
                {user.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Shield className="text-[#66734A]" size={19} />
            <div>
              <p className="text-xs text-[#77776F]">Role</p>
              <div className="mt-1">
                <RoleBadge roles={user.roles} />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <CalendarDays className="text-[#66734A]" size={19} />
            <div>
              <p className="text-xs text-[#77776F]">Joined</p>
              <p className="text-sm font-medium text-[#292B25]">
                {formatDate(user.createdAt)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Power className="text-[#66734A]" size={19} />
            <div>
              <p className="text-xs text-[#77776F]">Account Status</p>
              <div className="mt-1">
                <StatusBadge isActive={user.isActive} />
              </div>
            </div>
          </div>
        </div>

        {!isSuperAdmin && (
          <button
            disabled={actionLoading}
            onClick={() => onToggleStatus(user)}
            className={`mt-7 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${
              user.isActive
                ? "bg-red-50 text-red-700 hover:bg-red-100"
                : "bg-[#66734A] text-white hover:bg-[#56623E]"
            }`}
          >
            {actionLoading ? (
              <LoaderCircle className="animate-spin" size={17} />
            ) : (
              <Power size={17} />
            )}

            {user.isActive ? "Deactivate Account" : "Activate Account"}
          </button>
        )}

        {isSuperAdmin && (
          <p className="mt-5 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
            Superadmin accounts cannot be modified from this page.
          </p>
        )}
      </div>
    </div>
  );
};

// --------------------------------------------------
// Main page
// --------------------------------------------------

const AdminUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({
    totalUsers: 0,
    currentPage: 1,
    totalPages: 0,
    limit: 10,
  });

  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");

  const [selectedUser, setSelectedUser] = useState(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Fetch users
  const fetchUsers = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      setError("");

      const response = await getAdminUsers({
        search,
        role,
        status,
        page: pagination.currentPage,
        limit: pagination.limit,
      });

      setUsers(response.users || []);
      setPagination((previous) => ({
        ...previous,
        ...(response.pagination || {}),
      }));
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to fetch users."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [search, role, status, pagination.currentPage, pagination.limit]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchUsers();
    }, search ? 350 : 0);

    return () => clearTimeout(timeout);
  }, [fetchUsers, search]);

  // Summary cards use the currently fetched page.
  // Total users comes from the backend pagination response.
  const stats = useMemo(() => {
    return {
      total: pagination.totalUsers,
      customers: users.filter((user) =>
        user.roles?.includes("customer")
      ).length,
      sellers: users.filter((user) =>
        user.roles?.includes("seller")
      ).length,
      active: users.filter((user) => user.isActive).length,
    };
  }, [users, pagination.totalUsers]);

  // View user details
  const handleViewUser = async (userId) => {
    try {
      setError("");

      const response = await getAdminUserDetails(userId);
      setSelectedUser(response.user);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load user details."
      );
    }
  };

  // Change account status
  const handleToggleStatus = async (user) => {
    const nextStatus = !user.isActive;

    const confirmed = window.confirm(
      `Are you sure you want to ${
        nextStatus ? "activate" : "deactivate"
      } ${user.name}'s account?`
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);
      setError("");
      setSuccessMessage("");

      await updateAdminUserStatus(user._id, nextStatus);

      setUsers((previous) =>
        previous.map((item) =>
          item._id === user._id
            ? { ...item, isActive: nextStatus }
            : item
        )
      );

      setSelectedUser((previous) =>
        previous?._id === user._id
          ? { ...previous, isActive: nextStatus }
          : previous
      );

      setSuccessMessage(
        `${user.name}'s account has been ${
          nextStatus ? "activated" : "deactivated"
        }.`
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update account status."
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

  return (
    <div className="min-h-screen space-y-7 bg-[#F3EDE3] p-4 md:p-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-[#77776F]">
            Administration / Users
          </p>

          <h1 className="mt-2 text-2xl font-semibold text-[#292B25] md:text-3xl">
            User Management
          </h1>

          <p className="mt-2 text-sm text-[#77776F]">
            Manage customer, seller and administrator accounts.
          </p>
        </div>

        <button
          onClick={() => fetchUsers(false)}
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

      {/* Messages */}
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
            aria-label="Dismiss success message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Users"
          value={stats.total}
          icon={Users}
          description="Matching users"
        />

        <StatCard
          title="Customers"
          value={stats.customers}
          icon={UserCheck}
          description="On current page"
        />

        <StatCard
          title="Sellers"
          value={stats.sellers}
          icon={ShieldCheck}
          description="On current page"
        />

        <StatCard
          title="Active Accounts"
          value={stats.active}
          icon={UserCheck}
          description="On current page"
        />
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-[#DED7CB] bg-white p-4 md:p-5">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#77776F]"
            />

            <input
              type="text"
              value={search}
              onChange={handleFilterChange(setSearch)}
              placeholder="Search by name or email..."
              className="w-full rounded-xl border border-[#DED7CB] py-3 pl-11 pr-4 text-sm outline-none focus:border-[#66734A]"
            />
          </div>

          <select
            value={role}
            onChange={handleFilterChange(setRole)}
            className="rounded-xl border border-[#DED7CB] bg-white px-4 py-3 text-sm outline-none focus:border-[#66734A]"
          >
            <option value="">All Roles</option>
            <option value="customer">Customers</option>
            <option value="seller">Sellers</option>
            <option value="superadmin">Super Admins</option>
          </select>

          <select
            value={status}
            onChange={handleFilterChange(setStatus)}
            className="rounded-xl border border-[#DED7CB] bg-white px-4 py-3 text-sm outline-none focus:border-[#66734A]"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Users table */}
      <div className="overflow-hidden rounded-2xl border border-[#DED7CB] bg-white">
        <div className="flex items-center justify-between border-b border-[#DED7CB] px-5 py-4">
          <div>
            <h2 className="font-semibold text-[#292B25]">
              All Users
            </h2>
            <p className="mt-1 text-xs text-[#77776F]">
              {pagination.totalUsers} matching accounts
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <LoaderCircle
              className="animate-spin text-[#66734A]"
              size={32}
            />
          </div>
        ) : users.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-4 text-center">
            <Users size={36} className="text-[#B7B1A5]" />
            <h3 className="mt-4 font-semibold text-[#292B25]">
              No users found
            </h3>
            <p className="mt-1 text-sm text-[#77776F]">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left">
                <thead className="bg-[#FAF8F4]">
                  <tr className="text-xs uppercase tracking-wide text-[#77776F]">
                    <th className="px-5 py-4 font-medium">User</th>
                    <th className="px-5 py-4 font-medium">Role</th>
                    <th className="px-5 py-4 font-medium">Joined</th>
                    <th className="px-5 py-4 font-medium">Status</th>
                    <th className="px-5 py-4 text-right font-medium">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#EEE9E0]">
                  {users.map((user) => (
                    <tr
                      key={user._id}
                      className="transition hover:bg-[#FAF8F4]"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F3EDE3] font-semibold text-[#66734A]">
                            {user.name?.charAt(0)?.toUpperCase() || "U"}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-[#292B25]">
                              {user.name}
                            </p>
                            <p className="truncate text-xs text-[#77776F]">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <RoleBadge roles={user.roles} />
                      </td>

                      <td className="px-5 py-4 text-sm text-[#77776F]">
                        {formatDate(user.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge isActive={user.isActive} />
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end">
                          <button
                            onClick={() => handleViewUser(user._id)}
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
                  onClick={() => changePage(pagination.currentPage - 1)}
                  disabled={pagination.currentPage <= 1}
                  className="rounded-lg border border-[#DED7CB] p-2 text-[#292B25] hover:bg-[#F3EDE3] disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Previous page"
                >
                  <ChevronLeft size={18} />
                </button>

                <button
                  onClick={() => changePage(pagination.currentPage + 1)}
                  disabled={
                    pagination.currentPage >= pagination.totalPages
                  }
                  className="rounded-lg border border-[#DED7CB] p-2 text-[#292B25] hover:bg-[#F3EDE3] disabled:cursor-not-allowed disabled:opacity-40"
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
      {selectedUser && (
        <UserDetailsModal
          user={selectedUser}
          onClose={() => setSelectedUser(null)}
          onToggleStatus={handleToggleStatus}
          actionLoading={actionLoading}
        />
      )}
    </div>
  );
};

export default AdminUsersPage;
