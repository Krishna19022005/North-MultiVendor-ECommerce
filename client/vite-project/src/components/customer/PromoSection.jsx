
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import everydayBanner from "../../assets/banners/promo-everyday-essentials.png";
import curatedBanner from "../../assets/banners/promo-curated-collections.png";

function PromoSection() {
  return (
    <section className="bg-[#F3EDE3] px-6 py-20 sm:px-10 lg:px-16">
      <div className="mx-auto max-w-[1440px]">

        {/* Section Header */}
        <div className="mb-10">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-[#66734A]">
            The NØRTH Edit
          </p>

          <h2 className="text-3xl font-semibold text-[#292B25] sm:text-4xl">
            Discover Something Different
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-2">

          {/* Everyday Essentials */}
          <div className="group relative h-[380px] overflow-hidden">
            <img
              src={everydayBanner}
              alt="Everyday essentials collection"
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />

            <div className="absolute bottom-0 left-0 p-8 text-white">
              <h3 className="text-2xl font-semibold">
                Everyday Essentials
              </h3>

              <p className="mt-2 text-sm text-white/90">
                Thoughtful products for everyday living.
              </p>

              <Link
                to="/shop"
                className="mt-5 inline-flex items-center gap-2 text-sm font-medium transition hover:text-[#D8DDBF]"
              >
                Explore Now
                <ArrowRight
                  size={16}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
            </div>
          </div>

          {/* Curated Collections */}
          <div className="group relative h-[380px] overflow-hidden">
            <img
              src={curatedBanner}
              alt="Curated lifestyle collection"
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />

            <div className="absolute bottom-0 left-0 p-8 text-white">
              <h3 className="text-2xl font-semibold">
                Discover Your Style
              </h3>

              <p className="mt-2 text-sm text-white/90">
                Explore collections selected for you.
              </p>

              <Link
                to="/categories"
                className="mt-5 inline-flex items-center gap-2 text-sm font-medium transition hover:text-[#D8DDBF]"
              >
                Explore Collections
                <ArrowRight
                  size={16}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

export default PromoSection;
