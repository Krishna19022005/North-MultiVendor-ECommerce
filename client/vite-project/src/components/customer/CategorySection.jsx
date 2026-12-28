
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCategories } from "../../features/categories/categoryApi";

function CategorySection() {
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadCategories = async () => {
      try {
        setIsLoading(true);
        setError("");

        const response = await getCategories();

        if (isMounted) {
          const parentCategories = (response.categories || [])
            .filter((category) => !category.parentCategory)
            .filter((category) => category.isActive !== false);

          setCategories(parentCategories);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Unable to load categories."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadCategories();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="bg-[#F3EDE3] px-6 py-20 sm:px-10 lg:px-16">
      <div className="mx-auto w-full max-w-[1440px]">

        {/* Section Header */}
        <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-[#66734A]">
              Explore Our Range
            </p>

            <h2 className="text-3xl font-semibold tracking-tight text-[#292B25] sm:text-4xl">
              Shop by Category
            </h2>
          </div>

          <Link
            to="/categories"
            className="mb-1 text-sm font-medium text-[#66734A] transition hover:underline"
          >
            View All Categories →
          </Link>
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-[280px] animate-pulse bg-[#E4D9C8]"
              />
            ))}
          </div>
        )}

        {/* Error */}
        {!isLoading && error && (
          <div className="py-12 text-center">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && categories.length === 0 && (
          <div className="py-12 text-center">
            <p className="text-sm text-[#77776F]">
              No categories available yet.
            </p>
          </div>
        )}

        {/* Real Categories */}
        {!isLoading && !error && categories.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {categories.map((category) => (
              <Link
                key={category._id}
                to={`/categories/${category.slug}`}
                className="group relative h-[280px] overflow-hidden bg-[#E4D9C8]"
              >
                {category.image ? (
                  <img
                    src={category.image}
                    alt={category.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#E4D9C8]">
                    <span className="text-sm text-[#77776F]">
                      {category.name}
                    </span>
                  </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />

                <div className="absolute bottom-0 left-0 p-6">
                  <h3 className="text-lg font-semibold text-white">
                    {category.name}
                  </h3>

                  <p className="mt-2 text-xs text-white/80">
                    Explore Collection →
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}

      </div>
    </section>
  );
}

export default CategorySection;
