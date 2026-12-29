# NØRTH — Multi-Vendor E-Commerce Platform

A full-stack multi-vendor e-commerce platform where customers can discover and purchase products from multiple independent sellers. Sellers can manage their stores, products, orders, and payouts, while administrators manage the overall marketplace.

## 🌐 Live Demo

**Website:** https://north-multi-vendor-e-commerce.vercel.app/
**Demo Login Id** dora12@gmail.com, **Password** Dora@1902

**GitHub Repository:** https://github.com/Krishna19022005/North-MultiVendor-ECommerce

## ✨ Features

### Customer Features
- User registration and login
- Browse products, categories, and stores
- Search and filter products
- View detailed product information
- Shopping cart management
- Wishlist management
- Address management
- Secure checkout
- Cash on Delivery and Razorpay payment integration
- Order history and order tracking
- Order cancellation
- Product reviews and ratings
- Customer profile management
- Notifications
- Account preferences

### Seller Features
- Seller registration and application
- Seller dashboard
- Store management
- Product creation, editing, and deletion
- Product image uploads
- Order management
- Order details and status updates
- Inventory management
- Payout management

### Admin Features
- Admin dashboard
- User management
- Seller application management
- Approved seller management
- Product management
- Category management
- Order management
- Inventory management
- Payout management
- Reviews and ratings management

## 🛠️ Tech Stack

### Frontend
- React
- Vite
- JavaScript
- Tailwind CSS v4
- React Router DOM
- Redux Toolkit
- React Redux
- Axios
- React Hook Form
- Recharts
- Lucide React

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)
- Cookie Parser
- Cloudinary
- Razorpay

### Deployment
- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB Atlas

## 📁 Project Structure

```text
North-MultiVendor-ECommerce/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── features/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   └── ...
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── package.json
│   └── server.js
│
├── .gitignore
└── README.md
```

## ⚙️ Getting Started

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB database
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Krishna19022005/North-MultiVendor-ECommerce.git

cd North-MultiVendor-ECommerce
```

### 2. Set Up the Backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory.

```env
PORT=4000
NODE_ENV=development

MONGO_URI=your_mongodb_connection_string

CLIENT_URL=http://localhost:5173

JWT_SECRET=your_jwt_secret
JWT_EXPIRE=your_jwt_expiration

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
RAZORPAY_WEBHOOK_SECRET=your_razorpay_webhook_secret

SHIPPING_FEE=80
```

Start the backend:

```bash
npm run dev
```

The backend will run at:

```text
http://localhost:4000
```

### 3. Set Up the Frontend

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` directory.

```env
VITE_API_URL=http://localhost:4000/api
```

Start the frontend:

```bash
npm run dev
```

The frontend will run at:

```text
http://localhost:5173
```

## 🔐 Authentication & Authorization

The application uses JWT-based authentication and role-based authorization.

Different access levels are provided for:

- Customers
- Sellers
- Superadmins

Protected routes and backend authorization middleware restrict access to role-specific functionality.

## 💳 Payment Integration

NØRTH supports:

- Cash on Delivery (COD)
- Razorpay online payments
- Payment verification
- Razorpay webhook integration

## ☁️ Deployment

The application is deployed using:

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| Image Storage | Cloudinary |
| Payment Gateway | Razorpay |

For production deployment, configure the frontend API URL and backend CORS origin using the deployed application URLs.

## 🔒 Environment Variables

Never commit `.env` files, database credentials, API secrets, or payment gateway credentials to GitHub.

Use `.env.example` files containing placeholder values when sharing configuration requirements.

## 🚀 Future Improvements

- Advanced marketplace analytics
- More detailed seller performance reports
- Enhanced customer experience
- Additional marketplace management tools

## 👨‍💻 Author

**NØRTH — Multi-Vendor E-Commerce Platform**

Developed as a full-stack marketplace project using the MERN stack.

---

⭐ If you find this project interesting, consider giving the repository a star!
