
import { useEffect, useState } from "react";
import { LoaderCircle, PackageSearch, RefreshCw } from "lucide-react";

import { getCategories } from "../../features/categories/categoryApi";
import CategoryCard from "../../components/customer/CategoryCard";

function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchCategories = async () => {
      try {
        setIsLoading(true);
        setError("");

        const response = await getCategories();

        if (isMounted) {
          setCategories(response.categories || []);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
            "Unable to load categories. Please try again."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchCategories();

    return () => {
      isMounted = false;
    };
  }, []);

  const parentCategories = categories.filter(
    (category) => !category.parentCategory
  );

  const subCategories = categories.filter(
    (category) => category.parentCategory
  );

  return (
    <main className="min-h-screen bg-white">
      {/* Page Header */}
      <section className="bg-[#F3EDE3] px-6 py-20 text-center">
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-[#66734A]">
          Explore NØRTH
        </p>

        <h1 className="text-4xl font-semibold tracking-tight text-[#292B25] sm:text-5xl">
          Shop by Category
        </h1>

        <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#77776F]">
          Discover thoughtfully selected products across our
          collection of categories.
        </p>
      </section>

      <section className="mx-auto max-w-[1440px] px-6 py-16 sm:px-10">
        {isLoading ? (
          <div className="flex min-h-64 items-center justify-center">
            <LoaderCircle
              size={32}
              className="animate-spin text-[#66734A]"
            />
          </div>
        ) : error ? (
          <div className="flex min-h-64 flex-col items-center justify-center text-center">
            <p className="text-sm text-red-600">{error}</p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 flex items-center gap-2 bg-[#66734A] px-5 py-3 text-sm text-white hover:bg-[#53613B]"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        ) : categories.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center text-center">
            <PackageSearch
              size={40}
              className="mb-4 text-[#A7A296]"
            />

            <h2 className="text-xl font-medium text-[#292B25]">
              No categories available
            </h2>

            <p className="mt-2 text-sm text-[#77776F]">
              Categories will appear here once they are added.
            </p>
          </div>
        ) : (
          <div className="space-y-16">
            {/* Parent Categories */}
            {parentCategories.length > 0 && (
              <div>
                <div className="mb-8 flex items-end justify-between">
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#66734A]">
                      Browse Collections
                    </p>

                    <h2 className="text-2xl font-semibold text-[#292B25]">
                      All Categories
                    </h2>
                  </div>

                  <span className="text-sm text-[#77776F]">
                    {parentCategories.length} categories
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {parentCategories.map((category) => (
                    <CategoryCard
                      key={category._id}
                      category={category}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Subcategories */}
            {subCategories.length > 0 && (
              <div>
                <div className="mb-8">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#66734A]">
                    Explore Further
                  </p>

                  <h2 className="text-2xl font-semibold text-[#292B25]">
                    Subcategories
                  </h2>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {subCategories.map((category) => (
                    <CategoryCard
                      key={category._id}
                      category={category}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  );
}

export default CategoriesPage;
