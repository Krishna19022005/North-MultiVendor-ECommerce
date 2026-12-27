
import { Menu, Bell, UserCircle, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import LogoutButton from "../common/LogoutButton";

function SellerTopbar({ onMenuClick }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#DED7CB] bg-white px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="p-2 text-[#292B25] hover:bg-[#F3EDE3] lg:hidden"
          aria-label="Open navigation"
        >
          <Menu size={22} />
        </button>

        <span className="text-sm font-medium text-[#77776F]">
          Seller Portal
        </span>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <Link
          to="/"
          className="hidden items-center gap-2 px-3 py-2 text-xs font-medium text-[#66734A] hover:bg-[#F3EDE3] sm:flex"
        >
          <ExternalLink size={15} />
          Marketplace
        </Link>

        <Link
          to="/notifications"
          className="grid size-9 place-items-center text-[#77776F] hover:bg-[#F3EDE3]"
          aria-label="Notifications"
        >
          <Bell size={19} />
        </Link>

        <Link
          to="/profile"
          className="grid size-9 place-items-center text-[#77776F] hover:bg-[#F3EDE3]"
          aria-label="Profile"
        >
          <UserCircle size={21} />
        </Link>

        <div className="hidden sm:block">
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}

export default SellerTopbar;
