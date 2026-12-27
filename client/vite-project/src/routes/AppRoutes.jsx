
import { Routes, Route, Navigate } from "react-router-dom";

import MainLayout from "../layouts/MainLayouts";
import SellerLayout from "../layouts/SellerLayout";

import HomePage from "../pages/customer/HomePage";
import ShopPage from "../pages/customer/ShopPage";
import ProductDetailsPage from "../pages/customer/ProductDetailsPage";
import CartPage from "../pages/customer/CartPage";
import WishlistPage from "../pages/customer/WishlistPage";

import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";

import ProtectedRoute from "./ProtectedRoutes";

import ProfilePage from "../pages/customer/ProfilePage";
import AddressesPage from "../pages/customer/AddressesPage";
import OrdersPage from "../pages/customer/OrdersPage";
import AccountPreferencesPage from "../pages/customer/AccountPreferencesPage";
import NotificationsPage from "../pages/customer/NotificationPage";

import SearchPage from "../pages/customer/SearchPage";
import CategoriesPage from "../pages/customer/CategoriesPage";
import CategoryDetailPage from "../pages/customer/CategoryDetailPage";
import StoresPage from "../pages/customer/StoresPage";
import StoreDetailsPage from "../pages/customer/StoreDetailsPage";

import SellerDashboardPage from "../pages/seller/SellerDashboardPage";
import SellerProductsPage from "../pages/seller/SellerProductsPage";
import SellerProductFormPage from "../pages/seller/SellerProductFormPage";
import SellerStoreSettingsPage from "../pages/seller/SellerStoreSettingsPage";
import SellerOrdersPage from "../pages/seller/SellerOrdersPage";
import SellerOrderDetailsPage from "../pages/seller/SellerOrderDetailsPage";
import SellerInventoryPage from "../pages/seller/SellerInventoryPage";
import SellerPayoutsPage from "../pages/seller/SellerPayoutsPage";
import BecomeSellerPage from "../pages/customer/BecomeSellerPage";

import AdminLayout from "../layouts/AdminLayout";
import AdminDashboardPage from "../pages/admin/AdminDashboardPage";
import AdminSellerApplicationsPage from "../pages/admin/AdminSellerApplicationsPage";
import AdminUsersPage from "../pages/admin/AdminUsersPage";
import AdminSellersPage from "../pages/admin/AdminSellersPage";
import AdminProductsPage from "../pages/admin/AdminProductsPage";
import AdminCategoriesPage from "../pages/admin/AdminCategoriesPage";
import AdminOrdersPage from "../pages/admin/AdminOrdersPage";
import AdminInventoryPage from "../pages/admin/AdminInventoryPage";
import AdminPayoutsPage from "../pages/admin/AdminPayoutsPage";
import AdminReviewsPage from "../pages/admin/AdminReviewsPage";

import CheckoutPage from "../pages/customer/CheckoutPage";
import PaymentPage from "../pages/customer/PaymentPage";
import OrderConfirmationPage from "../pages/customer/OrderConfirmationPage";


function AppRoutes() {
  return (
    <Routes>
      {/* Customer Routes */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/products/:id" element={<ProductDetailsPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/stores" element={<StoresPage />} />
        <Route path="/search" element={<SearchPage />} />

        <Route path="/stores/:slug" element={<StoreDetailsPage />} />
        <Route path="/categories/:slug" element={<CategoryDetailPage />} />

        {/* Protected Customer Routes */}
        <Route
          element={
            <ProtectedRoute
              allowedRoles={["customer", "seller", "superadmin"]}
            />
          }
        >
          <Route
            path="/become-seller"
            element={<BecomeSellerPage />}
          />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/addresses" element={<AddressesPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route
            path="/payment/:orderId"
            element={<PaymentPage />}
          />

          <Route
            path="/order-confirmation/:orderId"
            element={<OrderConfirmationPage />}
          />
        </Route>
      </Route>

      {/* Authentication Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        path="/account-settings"
        element={<AccountPreferencesPage />}
      />

      {/* Protected Seller Routes */}
      <Route element={<ProtectedRoute allowedRoles={["seller"]} />}>
        <Route element={<SellerLayout />}>
          <Route path="/seller" element={<SellerDashboardPage />} />
          <Route path="/seller/products" element={<SellerProductsPage />} />

          <Route
            path="/seller/products/new"
            element={<SellerProductFormPage />}
          />

          <Route
            path="/seller/products/:productId/edit"
            element={<SellerProductFormPage />}
          />

          <Route
            path="/seller/store"
            element={<SellerStoreSettingsPage />}
          />

          <Route
            path="/seller/orders"
            element={<SellerOrdersPage />}
          />

          <Route
            path="/seller/orders/:orderId"
            element={<SellerOrderDetailsPage />}
          />

          <Route
            path="/seller/inventory"
            element={<SellerInventoryPage />}
          />

          <Route
            path="/seller/payouts"
            element={<SellerPayoutsPage />}
          />
        </Route>
      </Route>

      {/* Protected Admin Routes */}
      <Route element={<ProtectedRoute allowedRoles={["superadmin"]} />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminDashboardPage />} />

          <Route
            path="/admin/seller-applications"
            element={<AdminSellerApplicationsPage />}
          />

          <Route path="/admin/users" element={<AdminUsersPage />} />
          <Route path="/admin/sellers" element={<AdminSellersPage />} />
          <Route path="/admin/products" element={<AdminProductsPage />} />
          <Route path="/admin/categories" element={<AdminCategoriesPage />} />
          <Route path="/admin/orders" element={<AdminOrdersPage />} />
          <Route path="/admin/inventory" element={<AdminInventoryPage />} />
          <Route path="/admin/payouts" element={<AdminPayoutsPage />} />
          <Route path="/admin/reviews" element={<AdminReviewsPage />} />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default AppRoutes;
