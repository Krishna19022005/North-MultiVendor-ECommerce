
import { useEffect, useState } from "react";
import {
  Search,
  UserRound,
  Heart,
  ShoppingBag,
  Menu,
  X,
  LayoutDashboard,
  ChevronDown,
  Store,
  ShieldCheck,
  Bell,
} from "lucide-react";

import { Link, NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import LogoutButton from "../common/LogoutButton";

import {
  fetchUnreadCount,
  resetNotifications,
} from "../../features/notifications/notificationSlice";

function Navbar() {
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { totalItems: cartCount } = useSelector(
    (state) => state.cart
  );

  const wishlistItems = useSelector(
    (state) => state.wishlist.items
  );

  const { user, isAuthenticated, isInitialized } = useSelector(
    (state) => state.auth
  );

  const unreadCount = useSelector(
    (state) => state.notifications.unreadCount
  );

  const roles = user?.roles || [];

  const isCustomer = roles.includes("customer");
  const isSeller = roles.includes("seller");
  const isSuperadmin = roles.includes("superadmin");

  const wishlistCount = wishlistItems.length;

  useEffect(() => {
    if (!isInitialized) return;

    if (isAuthenticated && isCustomer) {
      dispatch(fetchUnreadCount());
    } else {
      dispatch(resetNotifications());
    }
  }, [dispatch, isInitialized, isAuthenticated, isCustomer]);

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        setAccountMenuOpen(false);
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();

    const query = searchQuery.trim();

    if (!query) return;

    navigate(`/search?q=${encodeURIComponent(query)}`);
    setSearchQuery("");
    setMobileMenuOpen(false);
  };

  const closeAccountMenu = () => {
    setAccountMenuOpen(false);
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  const navLinkClass = ({ isActive }) =>
    `relative py-2 transition-colors duration-200 ${
      isActive
        ? "font-semibold text-[#66734A] after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-full after:bg-[#66734A]"
        : "text-[#292B25] hover:text-[#66734A]"
    }`;

  const mobileLinkClass = ({ isActive }) =>
    `flex items-center justify-between border-b border-[#DED7CB] px-1 py-4 text-base transition-colors ${
      isActive
        ? "font-semibold text-[#66734A]"
        : "text-[#292B25] hover:text-[#66734A]"
    }`;

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-[#DED7CB] bg-[#F3EDE3]">
        <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between gap-5 px-5 sm:px-10">

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="grid size-10 shrink-0 place-items-center text-[#292B25] transition hover:text-[#66734A] lg:hidden"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
          >
            {mobileMenuOpen ? (
              <X size={23} />
            ) : (
              <Menu size={23} />
            )}
          </button>

          {/* Logo */}
          <Link
            to="/"
            onClick={closeMobileMenu}
            className="shrink-0 text-2xl font-semibold tracking-[0.2em] sm:text-3xl"
          >
            NØRTH
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-8 text-sm lg:flex">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>

            <NavLink to="/shop" className={navLinkClass}>
              Shop
            </NavLink>

            <NavLink to="/categories" className={navLinkClass}>
              Categories
            </NavLink>

            <NavLink to="/stores" className={navLinkClass}>
              Stores
            </NavLink>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-4 sm:gap-5">

            {/* Desktop Search */}
            <form
              onSubmit={handleSearch}
              className="hidden w-64 items-center border-b border-[#DED7CB] py-2 xl:flex"
            >
              <Search size={18} className="shrink-0 text-[#77776F]" />

              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                aria-label="Search products"
                className="ml-2 w-full bg-transparent text-sm text-[#292B25] outline-none placeholder:text-[#77776F]"
              />
            </form>

            {/* Mobile Search */}
            <NavLink
              to="/search"
              aria-label="Search products"
              className={({ isActive }) =>
                isActive ? "text-[#66734A]" : "text-[#292B25]"
              }
            >
              <Search size={20} />
            </NavLink>

            {/* Account Menu */}
            <div className="relative">
              {isAuthenticated ? (
                <>
                  <button
                    type="button"
                    onClick={() => setAccountMenuOpen((prev) => !prev)}
                    aria-expanded={accountMenuOpen}
                    aria-label="Account menu"
                    className="flex items-center gap-2"
                  >
                    <UserRound size={20} />

                    <span className="hidden text-sm sm:inline">
                      {user?.name?.split(" ")[0]}
                    </span>

                    <ChevronDown size={15} />
                  </button>

                  {accountMenuOpen && (
                    <div className="absolute right-0 top-12 z-50 w-60 border border-[#DED7CB] bg-white p-2 shadow-lg">
                      <div className="border-b border-[#DED7CB] px-3 py-3">
                        <p className="text-sm font-medium text-[#292B25]">
                          {user?.name}
                        </p>

                        <p className="mt-1 truncate text-xs text-[#77776F]">
                          {user?.email}
                        </p>

                        <p className="mt-2 text-xs capitalize text-[#66734A]">
                          {roles.join(", ")}
                        </p>
                      </div>

                      <NavLink
                        to="/profile"
                        onClick={closeAccountMenu}
                        className={({ isActive }) =>
                          `flex items-center gap-3 px-3 py-3 text-sm ${
                            isActive
                              ? "bg-[#F3EDE3] font-medium text-[#66734A]"
                              : "hover:bg-[#F3EDE3]"
                          }`
                        }
                      >
                        <LayoutDashboard size={17} />
                        My Account
                      </NavLink>

                      {isCustomer && !isSeller && (
                        <NavLink
                          to="/become-seller"
                          onClick={closeAccountMenu}
                          className={({ isActive }) =>
                            `flex items-center gap-3 px-3 py-3 text-sm ${
                              isActive
                                ? "bg-[#F3EDE3] font-medium text-[#66734A]"
                                : "hover:bg-[#F3EDE3]"
                            }`
                          }
                        >
                          <Store size={17} />
                          Become a Seller
                        </NavLink>
                      )}

                      {isSeller && (
                        <NavLink
                          to="/seller"
                          onClick={closeAccountMenu}
                          className={({ isActive }) =>
                            `flex items-center gap-3 px-3 py-3 text-sm ${
                              isActive
                                ? "bg-[#F3EDE3] font-medium text-[#66734A]"
                                : "hover:bg-[#F3EDE3]"
                            }`
                          }
                        >
                          <Store size={17} />
                          Seller Dashboard
                        </NavLink>
                      )}

                      {isSuperadmin && (
                        <NavLink
                          to="/admin"
                          onClick={closeAccountMenu}
                          className={({ isActive }) =>
                            `flex items-center gap-3 px-3 py-3 text-sm ${
                              isActive
                                ? "bg-[#F3EDE3] font-medium text-[#66734A]"
                                : "hover:bg-[#F3EDE3]"
                            }`
                          }
                        >
                          <ShieldCheck size={17} />
                          Admin Dashboard
                        </NavLink>
                      )}

                      <div className="border-t border-[#DED7CB]">
                        <LogoutButton className="w-full px-3 py-3 text-sm text-red-600 hover:bg-red-50" />
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <NavLink
                  to="/login"
                  aria-label="Account"
                  className={({ isActive }) =>
                    isActive ? "text-[#66734A]" : "text-[#292B25]"
                  }
                >
                  <UserRound size={20} />
                </NavLink>
              )}
            </div>

            {/* Notifications */}
            {isCustomer && (
              <NavLink
                to="/notifications"
                aria-label={`Notifications with ${unreadCount} unread`}
                className={({ isActive }) =>
                  `relative ${isActive ? "text-[#66734A]" : "text-[#292B25]"}`
                }
              >
                <Bell size={20} />

                {unreadCount > 0 && (
                  <span className="absolute -right-2.5 -top-2.5 grid size-5 place-items-center rounded-full bg-[#66734A] text-[10px] font-semibold text-white">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </NavLink>
            )}

            {/* Wishlist */}
            {isCustomer && (
              <NavLink
                to="/wishlist"
                aria-label={`Wishlist with ${wishlistCount} products`}
                className={({ isActive }) =>
                  `relative ${isActive ? "text-[#66734A]" : "text-[#292B25]"}`
                }
              >
                <Heart size={20} />

                {wishlistCount > 0 && (
                  <span className="absolute -right-2.5 -top-2.5 grid size-5 place-items-center rounded-full bg-[#66734A] text-[10px] font-semibold text-white">
                    {wishlistCount > 99 ? "99+" : wishlistCount}
                  </span>
                )}
              </NavLink>
            )}

            {/* Cart */}
            {isCustomer && (
              <NavLink
                to="/cart"
                aria-label={`Shopping cart with ${cartCount} items`}
                className={({ isActive }) =>
                  `relative ${isActive ? "text-[#66734A]" : "text-[#292B25]"}`
                }
              >
                <ShoppingBag size={20} />

                {cartCount > 0 && (
                  <span className="absolute -right-2.5 -top-2.5 grid size-5 place-items-center rounded-full bg-[#66734A] text-[10px] font-semibold text-white">
                    {cartCount > 99 ? "99+" : cartCount}
                  </span>
                )}
              </NavLink>
            )}

            {/* Guest Cart */}
            {!isAuthenticated && (
              <NavLink
                to="/cart"
                aria-label="Shopping cart"
                className={({ isActive }) =>
                  isActive ? "text-[#66734A]" : "text-[#292B25]"
                }
              >
                <ShoppingBag size={20} />
              </NavLink>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Menu Backdrop */}
      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={closeMobileMenu}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      {/* Mobile Navigation Drawer */}
      <aside
        id="mobile-navigation"
        className={`fixed bottom-0 left-0 top-20 z-50 w-[82%] max-w-sm overflow-y-auto border-r border-[#DED7CB] bg-[#F3EDE3] px-6 py-7 shadow-xl transition-transform duration-300 ease-in-out lg:hidden ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-hidden={!mobileMenuOpen}
      >
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#66734A]">
            Explore NØRTH
          </p>

          <button
            type="button"
            onClick={closeMobileMenu}
            aria-label="Close menu"
            className="grid size-9 place-items-center text-[#292B25]"
          >
            <X size={21} />
          </button>
        </div>

        {/* Mobile Search */}
        <form
          onSubmit={handleSearch}
          className="mt-7 flex items-center gap-3 border border-[#DED7CB] bg-white px-4 py-3"
        >
          <Search size={18} className="shrink-0 text-[#77776F]" />

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products..."
            aria-label="Search products"
            className="w-full bg-transparent text-sm text-[#292B25] outline-none placeholder:text-[#77776F]"
          />
        </form>

        {/* Main Links */}
        <nav className="mt-7 flex flex-col">
          <NavLink
            to="/"
            end
            onClick={closeMobileMenu}
            className={mobileLinkClass}
          >
            Home
          </NavLink>

          <NavLink
            to="/shop"
            onClick={closeMobileMenu}
            className={mobileLinkClass}
          >
            Shop
          </NavLink>

          <NavLink
            to="/categories"
            onClick={closeMobileMenu}
            className={mobileLinkClass}
          >
            Categories
          </NavLink>

          <NavLink
            to="/stores"
            onClick={closeMobileMenu}
            className={mobileLinkClass}
          >
            Stores
          </NavLink>
        </nav>

        {/* Customer Links */}
        {isCustomer && (
          <div className="mt-9">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#77776F]">
              Your Shopping
            </p>

            <nav className="flex flex-col">
              <NavLink
                to="/wishlist"
                onClick={closeMobileMenu}
                className={mobileLinkClass}
              >
                <span className="flex items-center gap-3">
                  <Heart size={18} />
                  Wishlist
                </span>
                {wishlistCount > 0 && (
                  <span className="text-xs text-[#66734A]">
                    {wishlistCount}
                  </span>
                )}
              </NavLink>

              <NavLink
                to="/cart"
                onClick={closeMobileMenu}
                className={mobileLinkClass}
              >
                <span className="flex items-center gap-3">
                  <ShoppingBag size={18} />
                  Shopping Bag
                </span>
                {cartCount > 0 && (
                  <span className="text-xs text-[#66734A]">
                    {cartCount}
                  </span>
                )}
              </NavLink>

              <NavLink
                to="/notifications"
                onClick={closeMobileMenu}
                className={mobileLinkClass}
              >
                <span className="flex items-center gap-3">
                  <Bell size={18} />
                  Notifications
                </span>
                {unreadCount > 0 && (
                  <span className="text-xs text-[#66734A]">
                    {unreadCount}
                  </span>
                )}
              </NavLink>
            </nav>
          </div>
        )}

        {/* Account Links */}
        <div className="mt-9 border-t border-[#DED7CB] pt-6">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#77776F]">
            Account
          </p>

          {isAuthenticated ? (
            <div className="flex flex-col">
              <NavLink
                to="/profile"
                onClick={closeMobileMenu}
                className={mobileLinkClass}
              >
                <span className="flex items-center gap-3">
                  <UserRound size={18} />
                  My Account
                </span>
              </NavLink>

              {isCustomer && !isSeller && (
                <NavLink
                  to="/become-seller"
                  onClick={closeMobileMenu}
                  className={mobileLinkClass}
                >
                  <span className="flex items-center gap-3">
                    <Store size={18} />
                    Become a Seller
                  </span>
                </NavLink>
              )}

              {isSeller && (
                <NavLink
                  to="/seller"
                  onClick={closeMobileMenu}
                  className={mobileLinkClass}
                >
                  <span className="flex items-center gap-3">
                    <Store size={18} />
                    Seller Dashboard
                  </span>
                </NavLink>
              )}

              {isSuperadmin && (
                <NavLink
                  to="/admin"
                  onClick={closeMobileMenu}
                  className={mobileLinkClass}
                >
                  <span className="flex items-center gap-3">
                    <ShieldCheck size={18} />
                    Admin Dashboard
                  </span>
                </NavLink>
              )}

              <div className="mt-5">
                <LogoutButton className="w-full border border-red-200 px-4 py-3 text-left text-sm text-red-600 hover:bg-red-50" />
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <Link
                to="/login"
                onClick={closeMobileMenu}
                className="bg-[#66734A] px-5 py-3 text-center text-sm font-medium text-white transition hover:bg-[#292B25]"
              >
                Login
              </Link>

              <Link
                to="/register"
                onClick={closeMobileMenu}
                className="border border-[#DED7CB] px-5 py-3 text-center text-sm font-medium text-[#292B25] transition hover:bg-white"
              >
                Create Account
              </Link>
            </div>
          )}
        </div>

        <p className="mt-10 text-xs tracking-wide text-[#77776F]">
          Thoughtfully curated living.
        </p>
      </aside>
    </>
  );
}

export default Navbar;
