
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  LoaderCircle,
  PackageSearch,
  RefreshCw,
} from "lucide-react";

import { getCategories } from "../../features/categories/categoryApi";
import { getProductsByCategory } from "../../features/products/productApi";
import ProductCard from "../../components/customer/ProductCard";

function CategoryDetailPage() {
  const { slug } = useParams();

  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [sort, setSort] = useState("newest");

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchCategoryData = async () => {
      try {
        setIsLoading(true);
        setError("");

        const categoryResponse = await getCategories();

        const selectedCategory = (
          categoryResponse.categories || []
        ).find((item) => item.slug === slug);

        if (!selectedCategory) {
          if (isMounted) {
            setCategory(null);
            setProducts([]);
          }
          return;
        }

        const productResponse = await getProductsByCategory(
          selectedCategory._id
        );

        if (isMounted) {
          setCategory(selectedCategory);
          setProducts(productResponse.products || []);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Unable to load this category."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchCategoryData();

    return () => {
      isMounted = false;
    };
  }, [slug]);

  const sortedProducts = useMemo(() => {
    const result = [...products];

    switch (sort) {
      case "price-low":
        return result.sort((a, b) => a.price - b.price);

      case "price-high":
        return result.sort((a, b) => b.price - a.price);

      case "oldest":
        return result.sort(
          (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
        );

      case "newest":
      default:
        return result.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
    }
  }, [products, sort]);

  if (isLoading) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle
          size={34}
          className="animate-spin text-[#66734A]"
        />
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
        <p className="text-sm text-red-600">{error}</p>

        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-5 flex items-center gap-2 bg-[#66734A] px-5 py-3 text-sm text-white"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </main>
    );
  }

  if (!category) {
    return (
      <main className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
        <PackageSearch
          size={42}
          className="mb-4 text-[#A7A296]"
        />

        <h1 className="text-2xl font-semibold text-[#292B25]">
          Category not found
        </h1>

        <p className="mt-2 text-sm text-[#77776F]">
          This category may have been removed or is no longer available.
        </p>

        <Link
          to="/categories"
          className="mt-6 bg-[#66734A] px-6 py-3 text-sm text-white"
        >
          Browse Categories
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white">
      {/* Breadcrumb */}
      <div className="mx-auto max-w-[1440px] px-6 pt-8 sm:px-10">
        <Link
          to="/categories"
          className="inline-flex items-center gap-2 text-sm text-[#77776F] transition hover:text-[#66734A]"
        >
          <ArrowLeft size={16} />
          All Categories
        </Link>
      </div>

      {/* Category Header */}
      <section className="mx-auto max-w-[1440px] px-6 py-12 sm:px-10">
        <div className="relative flex min-h-[260px] items-end overflow-hidden bg-[#F3EDE3]">
          {category.image && (
            <img
              src={category.image}
              alt={category.name}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}

          <div className="absolute inset-0 bg-gradient-to-r from-black/65 to-black/10" />

          <div className="relative z-10 max-w-2xl p-8 text-white sm:p-12">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em]">
              Explore NØRTH
            </p>

            <h1 className="text-4xl font-semibold sm:text-5xl">
              {category.name}
            </h1>

            {category.description && (
              <p className="mt-4 max-w-lg text-sm leading-7 text-white/85">
                {category.description}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Products */}
      <section className="mx-auto max-w-[1440px] px-6 pb-20 sm:px-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#66734A]">
              Discover the collection
            </p>

            <h2 className="text-2xl font-semibold text-[#292B25]">
              {category.name} Products
            </h2>

            <p className="mt-2 text-sm text-[#77776F]">
              {products.length} products
            </p>
          </div>

          <div className="flex items-center gap-3">
            <label
              htmlFor="category-sort"
              className="text-sm text-[#77776F]"
            >
              Sort by
            </label>

            <select
              id="category-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="border border-[#DED7CB] bg-white px-4 py-3 text-sm outline-none focus:border-[#66734A]"
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>
        </div>

        {sortedProducts.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center text-center">
            <PackageSearch
              size={40}
              className="mb-4 text-[#A7A296]"
            />

            <h3 className="text-xl font-medium text-[#292B25]">
              No products yet
            </h3>

            <p className="mt-2 text-sm text-[#77776F]">
              Products in this category will appear here once available.
            </p>

            <Link
              to="/shop"
              className="mt-6 text-sm font-medium text-[#66734A] underline"
            >
              Explore all products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {sortedProducts.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default CategoryDetailPage;
