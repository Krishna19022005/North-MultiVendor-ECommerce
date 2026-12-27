
import { useState } from "react";
import { Outlet } from "react-router-dom";

import SellerSidebar from "../components/seller/SellerSidebar";
import SellerTopbar from "../components/seller/SellerTopbar";

function SellerLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#FAF9F6]">
      <SellerSidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <div className="min-h-screen lg:pl-64">
        <SellerTopbar
          onMenuClick={() => setIsSidebarOpen(true)}
        />

        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default SellerLayout;
