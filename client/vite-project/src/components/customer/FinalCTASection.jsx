
import { ArrowRight, Store } from "lucide-react";
import { Link } from "react-router-dom";

function FinalCTASection() {
  return (
    <section className="bg-[#292B25] px-6 py-24 sm:px-10 lg:px-16">
      <div className="mx-auto max-w-[900px] text-center">
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.3em] text-[#A9B58F]">
          The NØRTH Experience
        </p>

        <h2 className="text-3xl font-semibold leading-tight text-[#F3EDE3] sm:text-5xl">
          Find Something You'll Love.
        </h2>

        <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-[#C8C4BA]">
          Explore thoughtfully curated products from independent stores.
          Discover quality, simplicity, and something a little different.
        </p>

        <div className="mt-9 flex flex-col justify-center gap-4 sm:flex-row">
          <Link
            to="/shop"
            className="inline-flex items-center justify-center gap-2 bg-[#66734A] px-8 py-4 text-sm font-medium text-white transition hover:bg-[#7D8B5D]"
          >
            Explore Collection
            <ArrowRight size={17} />
          </Link>

          <Link
            to="/become-seller"
            className="inline-flex items-center justify-center gap-2 border border-[#F3EDE3]/30 px-8 py-4 text-sm font-medium text-[#F3EDE3] transition hover:bg-[#F3EDE3] hover:text-[#292B25]"
          >
            <Store size={17} />
            Become a Seller
          </Link>
        </div>
      </div>
    </section>
  );
}

export default FinalCTASection;
