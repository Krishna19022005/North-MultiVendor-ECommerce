
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  LoaderCircle,
  PackageSearch,
  Store,
} from "lucide-react";

import {
  getPublicStoreBySlug,
  getPublicStoreProducts,
} from "../../features/stores/storeApi";

import ProductCard from "../../components/customer/ProductCard";

function StoreDetailsPage() {
  const { slug } = useParams();

  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);

  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [isLoading, setIsLoading] = useState(true);
  const [isStoreLoading, setIsStoreLoading] = useState(true);
  const [error, setError] = useState("");

  const limit = 12;

  const fetchStore = useCallback(async () => {
    try {
      setIsStoreLoading(true);

      const response = await getPublicStoreBySlug(slug);
      setStore(response.store);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load store details."
      );
    } finally {
      setIsStoreLoading(false);
    }
  }, [slug]);

  const fetchProducts = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");

      const response = await getPublicStoreProducts(slug, {
        page,
        limit,
        sort,
      });

      setProducts(response.products || []);
      setTotal(response.total || 0);
      setTotalPages(response.pages || 0);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load store products."
      );
    } finally {
      setIsLoading(false);
    }
  }, [slug, page, sort]);

  useEffect(() => {
    fetchStore();
  }, [fetchStore]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    setPage(1);
  }, [slug, sort]);

  if (isStoreLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle
          size={32}
          className="animate-spin text-[#66734A]"
        />
      </div>
    );
  }

  if (!store) {
    return (
      <main className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
        <Store size={42} className="mb-4 text-[#A7A296]" />

        <h1 className="text-2xl font-semibold text-[#292B25]">
          Store not found
        </h1>

        <p className="mt-2 text-sm text-[#77776F]">
          This store may be unavailable.
        </p>

        <Link
          to="/stores"
          className="mt-6 bg-[#66734A] px-6 py-3 text-sm text-white"
        >
          Browse Stores
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white">

      {/* Breadcrumb */}
      <div className="mx-auto max-w-[1440px] px-6 pt-8 sm:px-10">
        <Link
          to="/stores"
          className="inline-flex items-center gap-2 text-sm text-[#77776F] hover:text-[#66734A]"
        >
          <ArrowLeft size={16} />
          All Stores
        </Link>
      </div>

      {/* Store Banner */}
      <section className="mx-auto max-w-[1440px] px-6 py-8 sm:px-10">
        <div className="relative flex min-h-[300px] items-end overflow-hidden bg-[#F3EDE3]">

          {store.banner && (
            <img
              src={store.banner}
              alt={`${store.name} banner`}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}

          <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/10" />

          <div className="relative z-10 flex flex-wrap items-end gap-6 p-8 sm:p-12">

            <div className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-white bg-white">
              {store.logo ? (
                <img
                  src={store.logo}
                  alt={`${store.name} logo`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Store size={36} className="text-[#66734A]" />
              )}
            </div>

            <div className="text-white">
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em]">
                NØRTH Marketplace
              </p>

              <h1 className="text-3xl font-semibold sm:text-4xl">
                {store.name}
              </h1>

              {store.description && (
                <p className="mt-3 max-w-xl text-sm leading-7 text-white/85">
                  {store.description}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Store Information */}
      <section className="mx-auto max-w-[1440px] px-6 sm:px-10">
        <div className="flex flex-wrap gap-8 border-b border-[#DED7CB] py-6">
          {store.contactEmail && (
            <div>
              <p className="text-xs text-[#77776F]">
                Contact Email
              </p>

              <a
                href={`mailto:${store.contactEmail}`}
                className="mt-1 block text-sm text-[#292B25] hover:text-[#66734A]"
              >
                {store.contactEmail}
              </a>
            </div>
          )}

          {store.phone && (
            <div>
              <p className="text-xs text-[#77776F]">
                Phone
              </p>

              <a
                href={`tel:${store.phone}`}
                className="mt-1 block text-sm text-[#292B25] hover:text-[#66734A]"
              >
                {store.phone}
              </a>
            </div>
          )}

          <div>
            <p className="text-xs text-[#77776F]">
              Store Status
            </p>

            <p className="mt-1 text-sm font-medium text-[#54805B]">
              Active
            </p>
          </div>
        </div>
      </section>

      {/* Store Products */}
      <section className="mx-auto max-w-[1440px] px-6 py-16 sm:px-10">

        <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#66734A]">
              Shop This Store
            </p>

            <h2 className="text-2xl font-semibold text-[#292B25]">
              Our Collection
            </h2>

            <p className="mt-2 text-sm text-[#77776F]">
              {total} products
            </p>
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="border border-[#DED7CB] bg-white px-4 py-3 text-sm outline-none focus:border-[#66734A]"
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="priceLowToHigh">
              Price: Low to High
            </option>
            <option value="priceHighToLow">
              Price: High to Low
            </option>
          </select>
        </div>

        {isLoading ? (
          <div className="flex min-h-64 items-center justify-center">
            <LoaderCircle
              size={32}
              className="animate-spin text-[#66734A]"
            />
          </div>
        ) : error ? (
          <div className="py-16 text-center">
            <p className="text-sm text-red-600">{error}</p>

            <button
              type="button"
              onClick={fetchProducts}
              className="mt-4 text-sm font-medium text-[#66734A] underline"
            >
              Try Again
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center text-center">
            <PackageSearch
              size={40}
              className="mb-4 text-[#A7A296]"
            />

            <h3 className="text-xl font-medium text-[#292B25]">
              No products available
            </h3>

            <p className="mt-2 text-sm text-[#77776F]">
              This store hasn't listed any active products yet.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-12 flex items-center justify-center gap-5">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => {
                    setPage((current) => current - 1);
                    window.scrollTo({
                      top: 0,
                      behavior: "smooth",
                    });
                  }}
                  className="flex items-center gap-2 border border-[#DED7CB] px-4 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowLeft size={16} />
                  Previous
                </button>

                <span className="text-sm text-[#77776F]">
                  Page {page} of {totalPages}
                </span>

                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => {
                    setPage((current) => current + 1);
                    window.scrollTo({
                      top: 0,
                      behavior: "smooth",
                    });
                  }}
                  className="flex items-center gap-2 border border-[#DED7CB] px-4 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ArrowRight size={16} />
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}

export default StoreDetailsPage;
