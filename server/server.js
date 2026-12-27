
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const connect = require("./config/db");

// Routes
const authRoutes = require("./routes/authRoutes");
const sellerApplicationRoutes = require("./routes/sellerApplicationRoutes");
const adminSellerRoutes = require("./routes/adminSellerRoutes");
const adminApprovedSellerRoutes = require("./routes/adminApprovedSellerRoutes");
const adminUserRoutes = require("./routes/adminUserRoutes");

const storeRoutes = require("./routes/storeRoutes");
const productRoutes = require("./routes/productRoutes");
const publicProductRoutes = require("./routes/publicProductRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const cartRoutes = require("./routes/cartRoutes");
const wishlistRoutes = require("./routes/wishlistRoutes");
const addressRoutes = require("./routes/addressRoutes");
const orderRoutes = require("./routes/orderRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const sellerDashboardRoutes = require("./routes/sellerDashboardRoutes");
const adminDashboardRoutes = require("./routes/adminDashboardRoutes");
const payoutRoutes = require("./routes/payoutRoutes");
const profileRoutes = require("./routes/profileRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const inventoryRoutes = require("./routes/inventoryRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const searchRoutes = require("./routes/searchRoutes");
const shippingRoutes = require("./routes/shippingRoutes");
const passwordRoutes = require("./routes/passwordRoutes");
const contactInquiryRoutes = require("./routes/contactInquiryRoutes");
const adminProductRoutes = require("./routes/adminProductRoutes");
const newsletterRoutes = require("./routes/newsLetterRoutes");

// Environment variables
require("dotenv").config();

const app = express();

// =====================================================
// MIDDLEWARES
// =====================================================

app.use(
  express.json({
    verify: (req, res, buf) => {
      if (req.originalUrl === "/api/payments/webhook") {
        req.rawBody = Buffer.from(buf);
      }
    }
  })
);

app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true
  })
);

// =====================================================
// API ROUTES
// =====================================================

app.use("/api/auth", authRoutes);
app.use("/api/seller", sellerApplicationRoutes);

// Admin routes
app.use("/api/admin/sellers", adminSellerRoutes);
app.use("/api/admin/sellers", adminApprovedSellerRoutes);
app.use("/api/admin/users", adminUserRoutes);
app.use("/api/admin-dashboard", adminDashboardRoutes);

app.use("/api/store", storeRoutes);
app.use("/api/products", productRoutes);
app.use("/api/public/products", publicProductRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/addresses", addressRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/seller-dashboard", sellerDashboardRoutes);
app.use("/api/payouts", payoutRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/shipping", shippingRoutes);
app.use("/api/password", passwordRoutes);
app.use("/api/contact", contactInquiryRoutes);
app.use("/api/newsletter", newsletterRoutes);
app.use("/api/admin/products", adminProductRoutes);

// =====================================================
// HEALTH CHECK
// =====================================================

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "NORTH API is running successfully!"
  });
});

// =====================================================
// START SERVER
// =====================================================

const startServer = async () => {
  try {
    await connect();

    const PORT = process.env.PORT || 4000;

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
