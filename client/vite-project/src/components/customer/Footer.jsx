
import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="bg-[#292B25] px-8 pt-16 pb-8 text-[#F3EDE3] sm:px-12 lg:px-16">

      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-12 sm:grid-cols-2 md:grid-cols-4">

        {/* BRAND */}
        <div>
          <Link
            to="/"
            className="text-2xl font-semibold tracking-[0.2em]"
          >
            NØRTH
          </Link>

          <p className="mt-5 max-w-xs text-sm leading-7 text-[#C8C4BA]">
            Discover thoughtfully curated products from independent stores.
          </p>
        </div>

        {/* EXPLORE */}
        <div>
          <h3 className="font-medium">Explore</h3>

          <div className="mt-5 flex flex-col gap-4 text-sm text-[#C8C4BA]">
            <Link to="/shop" className="transition hover:text-white">
              Shop
            </Link>

            <Link to="/categories" className="transition hover:text-white">
              Categories
            </Link>

            <Link to="/stores" className="transition hover:text-white">
              Our Stores
            </Link>
          </div>
        </div>

        {/* CUSTOMER SUPPORT */}
        <div>
          <h3 className="font-medium">Customer Support</h3>

          <div className="mt-5 flex flex-col gap-4 text-sm text-[#C8C4BA]">
            <Link to="/contact" className="transition hover:text-white">
              Contact Us
            </Link>

            <Link to="/orders" className="transition hover:text-white">
              Track Order
            </Link>

            <Link to="/policies" className="transition hover:text-white">
              Policies
            </Link>
          </div>
        </div>

        {/* SELL WITH US */}
        <div>
          <h3 className="font-medium">Sell With Us</h3>

          <div className="mt-5 flex flex-col gap-4 text-sm text-[#C8C4BA]">
            <a
              href="/become-seller"
              className="transition hover:text-white"
            >
              Become a Seller
            </a>
          </div>
        </div>

      </div>

      {/* COPYRIGHT */}
      <div className="mx-auto mt-14 max-w-[1440px] border-t border-white/15 pt-6 text-center text-xs text-[#C8C4BA]">
        © {new Date().getFullYear()} NØRTH. All rights reserved.
      </div>

    </footer>
  );
}

export default Footer;
