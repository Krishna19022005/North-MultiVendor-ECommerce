
import { useEffect, useState } from "react";
import {
  LoaderCircle,
  Search,
  Store,
  RefreshCw,
} from "lucide-react";

import { getPublicStores } from "../../features/stores/storeApi";
import StoreCard from "../../components/customer/StoreCard";

function StoresPage() {
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const timer = setTimeout(async () => {
      try {
        setIsLoading(true);
        setError("");

        const response = await getPublicStores({
          q: search.trim() || undefined,
        });

        if (isMounted) {
          setStores(response.stores || []);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Unable to load stores."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }, 300);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [search]);

  return (
    <main className="min-h-screen bg-white">
      {/* Header */}
      <section className="bg-[#F3EDE3] px-6 py-20 text-center">
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-[#66734A]">
          Discover NØRTH
        </p>

        <h1 className="text-4xl font-semibold text-[#292B25] sm:text-5xl">
          Our Stores
        </h1>

        <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#77776F]">
          Explore independent stores and discover collections
          from our marketplace sellers.
        </p>
      </section>

      <section className="mx-auto max-w-[1440px] px-6 py-14 sm:px-10">
        {/* Search */}
        <div className="mb-10 flex max-w-md items-center gap-3 border-b border-[#DED7CB] py-3">
          <Search size={19} className="text-[#77776F]" />

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search stores..."
            className="w-full bg-transparent text-sm outline-none placeholder:text-[#77776F]"
          />
        </div>

        {/* Loading */}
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
              onClick={() => setSearch((value) => value)}
              className="mt-5 flex items-center gap-2 text-sm text-[#66734A]"
            >
              <RefreshCw size={16} />
              Retry
            </button>
          </div>
        ) : stores.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center text-center">
            <Store
              size={42}
              className="mb-4 text-[#A7A296]"
            />

            <h2 className="text-xl font-medium text-[#292B25]">
              {search ? "No stores found" : "No stores available"}
            </h2>

            <p className="mt-2 text-sm text-[#77776F]">
              {search
                ? "Try searching with a different store name."
                : "Stores will appear here when sellers are active."}
            </p>
          </div>
        ) : (
          <>
            <div className="mb-7 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-[#292B25]">
                Discover Stores
              </h2>

              <span className="text-sm text-[#77776F]">
                {stores.length} stores
              </span>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {stores.map((store) => (
                <StoreCard
                  key={store._id}
                  store={store}
                />
              ))}
            </div>
          </>
        )}
      </section>
    </main>
  );
}

export default StoresPage;
