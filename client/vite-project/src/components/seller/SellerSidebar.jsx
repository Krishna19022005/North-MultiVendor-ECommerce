
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Boxes,
  Store,
  Wallet,
  X,
  ShoppingCart,
} from "lucide-react";

const navigation = [
  { name: "Dashboard", path: "/seller", icon: LayoutDashboard, end: true },
  { name: "Products", path: "/seller/products", icon: Package },
  { name: "Orders", path: "/seller/orders", icon: ShoppingBag },
  { name: "Inventory", path: "/seller/inventory", icon: Boxes },
  { name: "Store Settings", path: "/seller/store", icon: Store },
  { name: "Payouts", path: "/seller/payouts", icon: Wallet },
];

function SellerSidebar({ isOpen, onClose }) {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[#DED7CB] bg-white transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="flex h-20 items-center justify-between border-b border-[#DED7CB] px-6">
          <div>
            <h1 className="text-2xl font-bold tracking-[0.2em] text-[#292B25]">
              NØRTH
            </h1>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#66734A]">
              Seller Workspace
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-[#77776F] hover:bg-[#F3EDE3] lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-6">
          <p className="mb-4 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#99968D]">
            Management
          </p>

          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-3 text-sm font-medium transition ${
                    isActive
                      ? "bg-[#F3EDE3] text-[#66734A]"
                      : "text-[#77776F] hover:bg-[#FAF9F6] hover:text-[#292B25]"
                  }`
                }
              >
                <Icon size={19} strokeWidth={1.8} />
                {item.name}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom link */}
        <div className="border-t border-[#DED7CB] p-4">
          <NavLink
            to="/"
            className="flex items-center gap-3 px-3 py-3 text-sm text-[#77776F] hover:bg-[#FAF9F6] hover:text-[#292B25]"
          >
            <ShoppingCart size={19} />
            Visit Marketplace
          </NavLink>
        </div>
      </aside>
    </>
  );
}

export default SellerSidebar;
