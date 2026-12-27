
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import heroImage from "../../assets/images/hero-main.webp";

function HeroSection() {
  return (
    <section className="overflow-hidden bg-[#F3EDE3]">
      <div className="mx-auto grid min-h-[auto] max-w-[1600px] grid-cols-1 items-center gap-10 px-6 py-12 sm:px-10 sm:py-16 lg:min-h-[calc(100vh-108px)] lg:grid-cols-2 lg:gap-12 lg:px-16 lg:py-10">

        {/* Left Content */}
        <div className="flex min-w-0 flex-col justify-center">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.3em] text-[#66734A]">
            Thoughtfully Curated Living
          </p>

          <h1 className="text-4xl font-semibold leading-[1.15] tracking-tight text-[#292B25] sm:text-5xl lg:text-[clamp(42px,3.6vw,58px)]">
            Discover Your Everyday{" "}
            <span className="text-[#66734A]">Essentials.</span>
          </h1>

          <p className="mt-6 max-w-lg text-base leading-8 text-[#77776F]">
            Explore a thoughtfully curated collection of products from
            independent stores, all in one place.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 bg-[#66734A] px-7 py-4 text-sm font-medium text-white transition hover:bg-[#292B25]"
            >
              Explore Collection
              <ArrowRight size={17} />
            </Link>

            <Link
              to="/categories"
              className="inline-flex items-center border border-[#66734A] px-7 py-4 text-sm font-medium text-[#66734A] transition hover:bg-[#66734A] hover:text-white"
            >
              Browse Categories
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap gap-x-10 gap-y-5 border-t border-[#DED7CB] pt-6">
            <div>
              <h3 className="text-2xl font-semibold text-[#292B25]">500+</h3>
              <p className="mt-1 text-xs text-[#77776F]">Curated Products</p>
            </div>

            <div>
              <h3 className="text-2xl font-semibold text-[#292B25]">50+</h3>
              <p className="mt-1 text-xs text-[#77776F]">Independent Stores</p>
            </div>
          </div>
        </div>

        {/* Right Image */}
        <div className="relative h-[380px] w-full sm:h-[480px] lg:h-[min(75vh,680px)]">
          <img
            src={heroImage}
            alt="Thoughtfully curated lifestyle collection"
            className="h-full w-full object-cover"
          />

          <div className="absolute bottom-5 left-5 max-w-[230px] bg-[#F3EDE3] px-5 py-4 sm:bottom-8 sm:left-8">
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#66734A]">
              The NØRTH Edit
            </p>

            <h3 className="mt-2 text-lg font-semibold text-[#292B25]">
              Made for Everyday Living
            </h3>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
