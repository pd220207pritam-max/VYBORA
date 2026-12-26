# VYBORA — Modern Minimalist Fashion E-Commerce Platform

> **"Wear Your Identity."**

VYBORA is a full-stack fashion e-commerce web application built with **React, Vite, Tailwind CSS, Node.js, Express, MongoDB, Mongoose, and JWT Authentication**. It features a minimalist editorial storefront (black, white, warm beige, subtle stone grey), complete product filtering, cart & wishlist persistence, safe test-mode checkout, customer accounts with reviews, and a role-protected Admin Dashboard.

---

## Local Development Links

Once both servers are running locally, open these URLs in your browser:

- **Frontend Storefront:** http://localhost:5173
- **Admin Dashboard:** http://localhost:5173/admin
- **Backend API Base:** http://localhost:5000/api
- **API Health Check:** http://localhost:5000/api/health

> **Repository:** https://github.com/pd220207pritam-max/VYBORA

---

## Key Features

### Storefront & Discovery
- **Editorial Homepage:** Sticky navbar with VYBORA logo, live search bar, category shortcuts, hero banner, value pillars, shop-by-category grid, Trending, New Arrivals, Best Sellers, promotional capsule banner, newsletter signup, and footer.
- **Product Catalog & Filtering:** Men's Fashion, Women's Fashion, Shoes, and Accessories. Filter by category, price range, size, color, brand, keyword search, and sort by popularity, newest, rating, or price.
- **Product Details:** Multi-image gallery, size & color selectors, quantity control, Add to Bag, Buy Now, material & care details, customer ratings & reviews (authenticated users can submit reviews), and related products.

### Shopping Experience
- **Cart & Coupons:** Add/remove items, update quantities, automatic subtotal & shipping calculation (free over ₹2,999), server-validated coupon codes (`VYBORA10`, `IDENTITY20`, `WELCOME500`), empty state, and `localStorage` persistence.
- **Wishlist:** Dedicated wishlist page with add/remove, move-to-bag action, and `localStorage` persistence.
- **Safe Test Checkout:** Customer details, delivery address, order summary, and safe test payment modes (`Test Card`, `UPI Test`, `Cash on Delivery`) with server-side price verification and automatic inventory decrement. No real card details are collected or stored.

### Authentication & Admin Console
- **JWT Auth & Profile:** Sign up, login, logout, bcrypt password hashing, profile & saved address editing, and personal order history.
- **Role-Protected Admin Dashboard (`/admin`):**
  - KPI overview: total revenue, total orders, total products, total customers, recent orders, low-stock watch.
  - Full product CRUD (add, edit, delete, stock & flag management).
  - Order status management (`Processing`, `Confirmed`, `Shipped`, `Delivered`, `Cancelled`).
  - Customer directory with order counts and total spend.

---

## Project Structure

```
VYBORA/
├── client/                  # React + Vite + Tailwind CSS v4 frontend
│   ├── src/
│   │   ├── api/client.js    # Fetch REST API helper with Bearer JWT header
│   │   ├── components/      # Navbar, Footer, ProductCard, Loader, ProtectedRoute
│   │   ├── context/         # AuthContext, CartContext, WishlistContext, ToastContext
│   │   ├── pages/           # Home, Shop, ProductDetails, Cart, Wishlist, Checkout,
│   │   │                    # OrderConfirmation, Login, Register, Profile, AdminDashboard, NotFound
│   │   └── utils/format.js  # Currency, discount, and date formatters
│   └── vite.config.js       # Vite config with /api proxy to backend
├── server/                  # Node.js + Express + Mongoose REST API
│   ├── config/db.js         # MongoDB connection (with dev in-memory fallback)
│   ├── controllers/         # Auth, Product, Order, Admin, Coupon, Newsletter
│   ├── data/products.js     # Curated sample fashion catalog & coupons
│   ├── middleware/          # JWT protect, adminOnly, error handler
│   ├── models/              # User, Product, Order, Coupon, Newsletter
│   ├── routes/              # REST API routes
│   ├── seed.js              # Standalone CLI seed script
│   └── server.js            # Express entry point
├── .env.example             # Environment variable template
└── package.json             # Root helper scripts
```

---

## Getting Started Locally

### Prerequisites
- **Node.js** 18+ (tested on Node 24)
- **npm** 9+
- **MongoDB** (local or Atlas). *If MongoDB is not running locally in development mode, the backend automatically starts an in-memory MongoDB instance (`mongodb-memory-server`) and seeds sample data so you can explore the full stack immediately.*

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Configure Environment Variables
Copy the example env files:
```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```
Update `server/.env` with your `MONGODB_URI`, a strong `JWT_SECRET`, and your preferred admin seed credentials.

### 3. Start Backend & Frontend
In two separate terminals from the project root:

**Terminal 1 — Backend API (`http://localhost:5000`):**
```bash
npm run dev:server
```

**Terminal 2 — Frontend Storefront (`http://localhost:5173`):**
```bash
npm run dev:client
```

### 4. Seed Script (Optional)
The server automatically seeds products, coupons, initial demo orders, and default accounts when starting on an empty database. To manually reset and re-seed:
```bash
npm run seed
```

### Default Local Demo Credentials
(Used only if not overridden in `server/.env` when seeding)
- **Admin Dashboard:** `admin@vybora.com` / `admin1234` (set `ADMIN_PASSWORD` in `.env` for production)
- **Demo Customer:** `maya@vybora.com` / `vybora123` (set `DEMO_USER_PASSWORD` in `.env`)

### Sample Coupon Codes
- `VYBORA10` — 10% off orders ₹1,499+
- `IDENTITY20` — 20% off orders ₹4,999+
- `WELCOME500` — Flat ₹500 off orders ₹2,499+

---

## REST API Overview

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/health` | Public | API health check |
| `POST` | `/api/auth/register` | Public | Register a new customer account |
| `POST` | `/api/auth/login` | Public | Sign in and receive JWT |
| `GET` / `PUT` | `/api/auth/me` | Auth | View or update profile & address |
| `GET` | `/api/products` | Public | List/filter/sort products & facets |
| `GET` | `/api/products/:id` | Public | Get product details by ID or slug |
| `POST` | `/api/products/:id/reviews` | Auth | Submit a product review |
| `POST` / `PUT` / `DELETE` | `/api/products(/:id)` | Admin | Manage products |
| `POST` | `/api/coupons/validate` | Public | Validate coupon & calculate discount |
| `POST` | `/api/orders` | Public/Auth | Place order (server-side price check) |
| `GET` | `/api/orders/my-orders` | Auth | Fetch logged-in user's orders |
| `GET` | `/api/admin/stats` | Admin | Dashboard KPIs, recent orders, low stock |
| `GET` | `/api/admin/orders` | Admin | List all orders |
| `PATCH` | `/api/admin/orders/:id/status` | Admin | Update order status |
| `GET` | `/api/admin/customers` | Admin | List customers & spend totals |
| `POST` | `/api/newsletter` | Public | Subscribe to newsletter |

---

## Production Build
```bash
npm run build
```
Outputs the optimized frontend bundle to `client/dist/`.
