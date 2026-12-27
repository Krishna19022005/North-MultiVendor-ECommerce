
import { Outlet } from "react-router-dom";

import AnnouncementBar from "../components/customer/AnnouncementBar";
import Navbar from "../components/customer/Navbar";
import Footer from "../components/customer/Footer";

function MainLayout() {
  return (
    <div className="min-h-screen">
      <AnnouncementBar />
      <Navbar />

      <main>
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}

export default MainLayout;
