
import { NavLink, Link } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Store,
  Package,
  ShoppingCart,
  Tags,
  Boxes,
  Wallet,
  Star,
  BarChart3,
  X,
  ShieldCheck,
} from "lucide-react";

const navigation = [
  {
    label: "Overview",
    path: "/admin",
    icon: LayoutDashboard,
    end: true,
  },
  {
    label: "Users",
    path: "/admin/users",
    icon: Users,
  },
  {
    label: "Sellers",
    path: "/admin/sellers",
    icon: Store,
  },
  {
    label: "Seller Applications",
    path: "/admin/seller-applications",
    icon: ShieldCheck,
  },
  {
    label: "Products",
    path: "/admin/products",
    icon: Package,
  },
  {
    label: "Categories",
    path: "/admin/categories",
    icon: Tags,
  },
  {
    label: "Orders",
    path: "/admin/orders",
    icon: ShoppingCart,
  },
  {
    label: "Inventory",
    path: "/admin/inventory",
    icon: Boxes,
  },
  {
    label: "Payouts",
    path: "/admin/payouts",
    icon: Wallet,
  },
  {
    label: "Reviews",
    path: "/admin/reviews",
    icon: Star,
  },
  {
    label: "Analytics",
    path: "/admin/analytics",
    icon: BarChart3,
  },
];

function AdminSidebar({ open = false, onClose = () => {} }) {
  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <button
          type="button"
          aria-label="Close admin menu"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[#DED7CB] bg-[#292B25] text-white transition-transform duration-300 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
          <Link
            to="/admin"
            onClick={onClose}
            className="text-2xl font-semibold tracking-[0.2em]"
          >
            NØRTH
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-white/70 hover:bg-white/10 lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        {/* Admin label */}
        <div className="px-6 pb-3 pt-7">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">
            Administration
          </p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-5">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition ${
                    isActive
                      ? "bg-[#66734A] font-medium text-white"
                      : "text-white/65 hover:bg-white/10 hover:text-white"
                  }`
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="border-t border-white/10 p-4">
          <div className="flex items-center gap-3 rounded-lg bg-white/5 p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#66734A]">
              <ShieldCheck size={18} />
            </div>

            <div>
              <p className="text-sm font-medium">Admin Panel</p>
              <p className="mt-0.5 text-xs text-white/45">
                NØRTH Management
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

export default AdminSidebar;
