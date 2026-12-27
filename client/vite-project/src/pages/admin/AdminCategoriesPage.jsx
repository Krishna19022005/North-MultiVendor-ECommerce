
import { useCallback, useEffect, useState } from "react";
import {
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  FolderTree,
  CheckCircle,
  XCircle,
  RefreshCw,
} from "lucide-react";

import {
  getAdminCategories,
  getAdminCategoryStats,
  getAdminCategoryDetails,
  updateCategory,
  deleteCategory,
} from "../../features/admin/adminCategoryApi";

import CategoryFormModal from "../../components/admin/CategoryFormModal";

const statusStyle = (active) =>
  active
    ? "bg-green-100 text-green-800"
    : "bg-red-100 text-red-700";

function StatCard({ title, value, icon: Icon }) {
  return (
    <div className="rounded-xl border border-[#DED7CB] bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-[#77776F]">{title}</p>
        <div className="rounded-lg bg-[#F3EDE3] p-2 text-[#66734A]">
          <Icon size={19} />
        </div>
      </div>

      <p className="mt-3 text-2xl font-semibold text-[#292B25]">
        {value ?? 0}
      </p>
    </div>
  );
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState(null);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [parentCategory, setParentCategory] = useState("");

  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);

  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [actionLoading, setActionLoading] = useState(null);

  const [selectedCategory, setSelectedCategory] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  // Create/edit modal state
  const [formOpen, setFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  // Fetch categories
  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getAdminCategories({
        search: search.trim(),
        status,
        parentCategory,
        page,
        limit: 10,
      });

      setCategories(result.categories || []);
      setTotal(result.total || 0);
      setPages(Math.max(1, result.pages || 1));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load categories."
      );
    } finally {
      setLoading(false);
    }
  }, [search, status, parentCategory, page]);

  // Fetch statistics
  const fetchStats = useCallback(async () => {
    try {
      setStatsLoading(true);

      const result = await getAdminCategoryStats();

      setStats(result.stats);
    } catch (err) {
      setActionError(
        err.response?.data?.message ||
          "Failed to load category statistics."
      );
    } finally {
      setStatsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeout = setTimeout(fetchCategories, 350);

    return () => clearTimeout(timeout);
  }, [fetchCategories]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // Refresh everything
  const refreshAll = async () => {
    await Promise.all([
      fetchCategories(),
      fetchStats(),
    ]);
  };

  // Filter changes
  const changeFilter = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  // Open create modal
  const openCreateForm = () => {
    setEditingCategory(null);
    setFormOpen(true);
  };

  // Open edit modal
  const openEditForm = (category) => {
    setEditingCategory(category);
    setFormOpen(true);
  };

  // Close modal
  const closeForm = () => {
    setFormOpen(false);
    setEditingCategory(null);
  };

  // After successful create/update
  const handleCategorySaved = async () => {
    setActionError("");
    await refreshAll();
  };

  // View category details
  const handleView = async (categoryId) => {
    try {
      setDetailsLoading(true);
      setActionError("");

      const result = await getAdminCategoryDetails(categoryId);

      setSelectedCategory(result.category);
    } catch (err) {
      setActionError(
        err.response?.data?.message ||
          "Failed to load category details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  // Activate/deactivate category
  const handleToggleStatus = async (category) => {
    try {
      setActionLoading(category._id);
      setActionError("");

      await updateCategory(category._id, {
        isActive: !category.isActive,
      });

      await refreshAll();

      if (selectedCategory?._id === category._id) {
        const result = await getAdminCategoryDetails(category._id);
        setSelectedCategory(result.category);
      }
    } catch (err) {
      setActionError(
        err.response?.data?.message ||
          "Failed to update category."
      );
    } finally {
      setActionLoading(null);
    }
  };

  // Delete category
  const handleDelete = async (category) => {
    const confirmed = window.confirm(
      `Delete "${category.name}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setActionLoading(category._id);
      setActionError("");

      await deleteCategory(category._id);

      if (selectedCategory?._id === category._id) {
        setSelectedCategory(null);
      }

      await refreshAll();
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Failed to delete category.";

      const references = err.response?.data?.references;

      setActionError(
        references
          ? `${message}. Products: ${references.productCount}, child categories: ${references.childCount}.`
          : message
      );
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[#292B25]">
            Category Management
          </h1>

          <p className="mt-1 text-sm text-[#77776F]">
            Manage your marketplace categories.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={refreshAll}
            className="inline-flex items-center gap-2 rounded-lg border border-[#DED7CB] bg-white px-4 py-2 text-sm hover:bg-[#F3EDE3]"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            onClick={openCreateForm}
            className="inline-flex items-center gap-2 rounded-lg bg-[#66734A] px-4 py-2 text-sm font-medium text-white hover:bg-[#56623D]"
          >
            <Plus size={17} />
            Add Category
          </button>
        </div>
      </div>

      {/* Error */}
      {actionError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {actionError}

          <button
            onClick={() => setActionError("")}
            className="ml-3 font-semibold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Categories"
          value={statsLoading ? "..." : stats?.total}
          icon={FolderTree}
        />

        <StatCard
          title="Active"
          value={statsLoading ? "..." : stats?.active}
          icon={CheckCircle}
        />

        <StatCard
          title="Inactive"
          value={statsLoading ? "..." : stats?.inactive}
          icon={XCircle}
        />

        <StatCard
          title="Categories With Products"
          value={
            statsLoading
              ? "..."
              : stats?.categoriesWithProducts
          }
          icon={FolderTree}
        />
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-[#DED7CB] bg-white p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">

          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#77776F]"
            />

            <input
              value={search}
              onChange={(e) =>
                changeFilter(setSearch)(e.target.value)
              }
              placeholder="Search categories..."
              className="w-full rounded-lg border border-[#DED7CB] py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#66734A]"
            />
          </div>

          <select
            value={status}
            onChange={(e) =>
              changeFilter(setStatus)(e.target.value)
            }
            className="rounded-lg border border-[#DED7CB] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#66734A]"
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <select
            value={parentCategory}
            onChange={(e) =>
              changeFilter(setParentCategory)(e.target.value)
            }
            className="rounded-lg border border-[#DED7CB] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#66734A]"
          >
            <option value="">All parent types</option>
            <option value="root">Parent categories only</option>
          </select>
        </div>

        {(search || status || parentCategory) && (
          <button
            onClick={() => {
              setSearch("");
              setStatus("");
              setParentCategory("");
              setPage(1);
            }}
            className="mt-3 text-sm font-medium text-[#66734A] hover:underline"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Category Table */}
      <div className="overflow-hidden rounded-xl border border-[#DED7CB] bg-white">

        <div className="flex items-center justify-between border-b border-[#DED7CB] p-4">
          <h2 className="font-semibold text-[#292B25]">
            All Categories
          </h2>

          <span className="text-sm text-[#77776F]">
            {total} categories
          </span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-[#77776F]">
            Loading categories...
          </div>
        ) : error ? (
          <div className="p-12 text-center text-sm text-red-600">
            {error}

            <button
              onClick={fetchCategories}
              className="ml-2 underline"
            >
              Retry
            </button>
          </div>
        ) : categories.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#77776F]">
            No categories found.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px] text-left text-sm">
                <thead className="bg-[#F8F6F2] text-xs uppercase text-[#77776F]">
                  <tr>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Parent</th>
                    <th className="px-4 py-3">Products</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Created</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#DED7CB]">
                  {categories.map((category) => (
                    <tr
                      key={category._id}
                      className="hover:bg-[#FCFBF9]"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {category.image ? (
                            <img
                              src={category.image}
                              alt={category.name}
                              className="h-11 w-11 rounded-lg border border-[#DED7CB] object-cover"
                            />
                          ) : (
                            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#F3EDE3] text-[#66734A]">
                              <FolderTree size={19} />
                            </div>
                          )}

                          <div>
                            <p className="font-medium text-[#292B25]">
                              {category.name}
                            </p>

                            <p className="text-xs text-[#77776F]">
                              {category.slug}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3 text-[#55564F]">
                        {category.parentCategory?.name || "Root"}
                      </td>

                      <td className="px-4 py-3 text-[#55564F]">
                        {category.productCount ?? 0}
                      </td>

                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyle(category.isActive)}`}
                        >
                          {category.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-[#77776F]">
                        {new Date(
                          category.createdAt
                        ).toLocaleDateString("en-IN")}
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">

                          <button
                            onClick={() => handleView(category._id)}
                            title="View category"
                            className="rounded-lg border border-[#DED7CB] p-2 text-[#66734A] hover:bg-[#F3EDE3]"
                          >
                            <Eye size={16} />
                          </button>

                          <button
                            onClick={() => openEditForm(category)}
                            title="Edit category"
                            className="rounded-lg border border-[#DED7CB] p-2 text-[#66734A] hover:bg-[#F3EDE3]"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            onClick={() => handleToggleStatus(category)}
                            disabled={actionLoading === category._id}
                            title={
                              category.isActive
                                ? "Deactivate"
                                : "Activate"
                            }
                            className="rounded-lg border border-[#DED7CB] p-2 text-[#66734A] hover:bg-[#F3EDE3] disabled:opacity-50"
                          >
                            {category.isActive ? (
                              <XCircle size={16} />
                            ) : (
                              <CheckCircle size={16} />
                            )}
                          </button>

                          <button
                            onClick={() => handleDelete(category)}
                            disabled={actionLoading === category._id}
                            title="Delete category"
                            className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                          >
                            <Trash2 size={16} />
                          </button>

                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DED7CB] p-4">
              <p className="text-sm text-[#77776F]">
                Page {page} of {pages}
              </p>

              <div className="flex gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="rounded-lg border border-[#DED7CB] px-4 py-2 text-sm disabled:opacity-40"
                >
                  Previous
                </button>

                <button
                  disabled={page >= pages}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-lg border border-[#DED7CB] px-4 py-2 text-sm disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Category Details Modal */}
      {selectedCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6">

            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#292B25]">
                Category Details
              </h2>

              <button
                onClick={() => setSelectedCategory(null)}
                className="text-sm text-[#77776F] hover:text-[#292B25]"
              >
                Close
              </button>
            </div>

            {selectedCategory.image && (
              <img
                src={selectedCategory.image}
                alt={selectedCategory.name}
                className="mt-4 h-48 w-full rounded-xl object-cover"
              />
            )}

            <h3 className="mt-4 text-xl font-semibold text-[#292B25]">
              {selectedCategory.name}
            </h3>

            <p className="mt-2 text-sm text-[#77776F]">
              {selectedCategory.description || "No description"}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-[#F8F6F2] p-3">
                <p className="text-xs text-[#77776F]">
                  Products
                </p>

                <p className="mt-1 font-semibold text-[#292B25]">
                  {selectedCategory.productCount}
                </p>
              </div>

              <div className="rounded-lg bg-[#F8F6F2] p-3">
                <p className="text-xs text-[#77776F]">
                  Child categories
                </p>

                <p className="mt-1 font-semibold text-[#292B25]">
                  {selectedCategory.childCount}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create/Edit Category Form */}
      <CategoryFormModal
        open={formOpen}
        category={editingCategory}
        onClose={closeForm}
        onSaved={handleCategorySaved}
      />

      {/* Details loading */}
      {detailsLoading && (
        <div className="fixed bottom-5 right-5 rounded-lg bg-[#292B25] px-4 py-3 text-sm text-white">
          Loading category details...
        </div>
      )}
    </div>
  );
}
