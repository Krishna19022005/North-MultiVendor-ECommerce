
import { useSelector } from "react-redux";
import { Menu, ExternalLink, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import LogoutButton from "../common/LogoutButton";

function AdminTopbar({ onMenuClick }) {
  const { user } = useSelector((state) => state.auth);

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-[#DED7CB] bg-white px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open admin menu"
          className="rounded-lg p-2 text-[#292B25] hover:bg-[#F3EDE3] lg:hidden"
        >
          <Menu size={22} />
        </button>

        <div>
          <p className="text-xs text-[#77776F]">
            NØRTH Marketplace
          </p>
          <h2 className="text-sm font-semibold text-[#292B25] sm:text-base">
            Administration
          </h2>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-5">
        <Link
          to="/"
          className="hidden items-center gap-2 text-sm text-[#77776F] hover:text-[#66734A] sm:flex"
        >
          Visit marketplace
          <ExternalLink size={15} />
        </Link>

        <div className="hidden h-8 w-px bg-[#DED7CB] sm:block" />

        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F3EDE3] text-[#66734A]">
            <ShieldCheck size={18} />
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-medium text-[#292B25]">
              {user?.name || "Administrator"}
            </p>
            <p className="text-xs text-[#77776F]">
              Super Admin
            </p>
          </div>
        </div>

        <LogoutButton className="rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50" />
      </div>
    </header>
  );
}

export default AdminTopbar;
