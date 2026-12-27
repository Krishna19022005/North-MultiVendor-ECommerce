
import { Link } from "react-router-dom";
import { ArrowUpRight, Store } from "lucide-react";

function StoreCard({ store }) {
  return (
    <article className="group overflow-hidden border border-[#DED7CB] bg-white transition hover:shadow-md">
      <Link to={`/stores/${store.slug}`}>
        <div className="relative aspect-[16/9] overflow-hidden bg-[#F3EDE3]">
          {store.banner ? (
            <img
              src={store.banner}
              alt={`${store.name} banner`}
              loading="lazy"
              className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <Store size={42} className="text-[#A7A296]" />
            </div>
          )}
        </div>

        <div className="p-5">
          <div className="flex items-center gap-4">
            <div className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-full border border-[#DED7CB] bg-[#F3EDE3]">
              {store.logo ? (
                <img
                  src={store.logo}
                  alt={`${store.name} logo`}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              ) : (
                <Store size={23} className="text-[#66734A]" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="truncate text-lg font-semibold text-[#292B25]">
                {store.name}
              </h2>

              <p className="text-xs text-[#54805B]">
                Active Store
              </p>
            </div>

            <ArrowUpRight
              size={20}
              className="shrink-0 text-[#77776F] transition group-hover:text-[#66734A]"
            />
          </div>

          {store.description && (
            <p className="mt-4 line-clamp-2 text-sm leading-6 text-[#77776F]">
              {store.description}
            </p>
          )}

          <p className="mt-5 text-sm font-medium text-[#66734A]">
            Visit Store →
          </p>
        </div>
      </Link>
    </article>
  );
}

export default StoreCard;
