# NØRTH — Multi-Vendor E-Commerce Marketplace

NØRTH is a full-stack multi-vendor e-commerce marketplace built using the MERN stack. It allows customers to discover and purchase products from multiple sellers, sellers to manage their stores and orders, and administrators to manage the overall marketplace.

## Features

### Customer
- User registration and authentication
- Browse products, categories, and stores
- Search and filter products
- Product details and reviews
- Shopping cart and wishlist
- Address management
- Order placement and order tracking
- Cash on Delivery and Razorpay payment integration
- Notifications
- Customer profile management

### Seller
- Seller application and approval workflow
- Seller dashboard
- Store management
- Product creation and management
- Product image uploads
- Inventory management
- Order management
- Payout management
- Sales overview

### Administrator
- Admin dashboard
- User management
- Seller application management
- Approved seller management
- Product management
- Category management
- Order management
- Inventory management
- Payout management
- Review management

## Tech Stack

### Frontend
- React
- JavaScript
- Vite
- Tailwind CSS v4
- Redux Toolkit
- React Redux
- React Router DOM
- Axios
- React Hook Form
- Recharts
- Lucide React

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- Cookie Parser
- Cloudinary
- Razorpay

## Project Structure

```text
NORTH/
│
├── client/
│   ├── public/
│   └── src/
│       ├── app/
│       ├── assets/
│       ├── components/
│       ├── features/
│       ├── layouts/
│       ├── pages/
│       ├── routes/
│       ├── services/
│       ├── App.jsx
│       └── main.jsx
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   └── server.js
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB or MongoDB Atlas
- Git

### 1. Clone the Repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd NORTH
```

### 2. Install Backend Dependencies

```bash
cd server
npm install
```

### 3. Configure Backend Environment Variables

Create a `.env` file inside the `server` directory.

```env
PORT=4000
NODE_ENV=development

MONGO_URI=your_mongodb_connection_string

CLIENT_URL=http://localhost:5173

JWT_SECRET=your_jwt_secret
JWT_EXPIRE=7d

CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
RAZORPAY_WEBHOOK_SECRET=your_razorpay_webhook_secret

SHIPPING_FEE=80
```

Replace the placeholder values with your actual credentials. Keep your `.env` file private.

### 4. Start the Backend

```bash
npm run dev
```

The backend will run at:

```text
http://localhost:4000
```

### 5. Install Frontend Dependencies

Open another terminal:

```bash
cd client
npm install
```

### 6. Configure Frontend Environment Variables

Create a `.env` file inside the `client` directory.

```env
VITE_API_URL=http://localhost:4000/api
```

### 7. Start the Frontend

```bash
npm run dev
```

The frontend will run at:

```text
http://localhost:5173
```

## Authentication & Authorization

NØRTH uses role-based access control.

Supported roles:

- `customer`
- `seller`
- `superadmin`

Protected routes and backend authorization middleware control access to customer, seller, and administrator functionality.

Authentication uses JWT-based HTTP-only cookies.

## Payment Integration

NØRTH supports:

- Cash on Delivery (COD)
- Razorpay online payments
- Payment signature verification
- Payment webhook handling
- Refund management

Use Razorpay test credentials while developing and testing payments.

## Design System

The interface follows a clean and minimal design approach.

| Color | Hex |
|---|---|
| Warm Ivory | `#F3EDE3` |
| Olive Green | `#66734A` |
| Charcoal | `#292B25` |
| Sand Beige | `#E4D9C8` |
| White | `#FFFFFF` |

## Development

Run the frontend and backend in separate terminals.

```bash
# Backend
cd server
npm run dev
```

```bash
# Frontend
cd client
npm run dev
```

## Security

- Environment variables are excluded from Git.
- Authentication uses HTTP-only cookies.
- Backend routes enforce role-based authorization.
- Payment verification is performed on the backend.
- Never expose private API credentials in frontend code.

## Future Improvements

- End-to-end automated testing
- Production deployment
- Performance optimization
- Enhanced analytics
- Additional marketplace features

## License

This project is currently developed as a learning and portfolio project. All rights reserved unless a license is added to this repository.

---

**NØRTH — A marketplace built for modern commerce.**
