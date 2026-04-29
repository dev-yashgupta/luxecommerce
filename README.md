# LuxeCommerce — Full Stack E-Commerce

A complete fashion e-commerce platform with Node.js/Express backend + MongoDB.

## 🚀 Quick Start

### Prerequisites
- Node.js v16+
- MongoDB (local or Atlas)

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
Edit `.env` (already created):
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/luxecommerce
JWT_SECRET=luxecommerce_super_secret_jwt_key_2024
JWT_EXPIRE=7d
```

### 3. Seed the database
```bash
npm run seed
```
This creates:
- **Admin:** `admin@luxecommerce.com` / `Admin@123`
- **Test User:** `user@luxecommerce.com` / `User@123`
- 10 sample products
- 3 coupon codes: `WELCOME10`, `FLAT200`, `LUXE20`

### 4. Start the server
```bash
npm start
```
Open → **http://localhost:5000**

---

## 📁 Project Structure

```
├── server.js              # Express entry point
├── .env                   # Environment variables
├── backend/
│   ├── models/            # Mongoose schemas
│   │   ├── User.js
│   │   ├── Product.js
│   │   ├── Order.js
│   │   ├── Cart.js
│   │   ├── Wishlist.js
│   │   ├── Coupon.js
│   │   └── Contact.js
│   ├── controllers/       # Route handlers
│   ├── routes/            # Express routers
│   ├── middleware/        # JWT auth guard
│   ├── utils/             # Token generator
│   └── seed.js            # Database seeder
├── js/                    # Frontend API client
│   ├── api.js             # Shared API + toast helper
│   ├── products.js        # Products page
│   ├── cart.js            # Cart page
│   ├── checkout.js        # Checkout page
│   ├── orders.js          # Orders page
│   ├── wishlist.js        # Wishlist page
│   ├── profile.js         # Profile page
│   ├── contact.js         # Contact form
│   └── admin.js           # All admin pages
└── *.html                 # Frontend pages
```

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | User login |
| POST | `/api/auth/admin-login` | Admin login |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/change-password` | Change password |

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | List products (filter/sort/paginate) |
| GET | `/api/products/:id` | Get single product |
| POST | `/api/products` | Create product (admin) |
| PUT | `/api/products/:id` | Update product (admin) |
| DELETE | `/api/products/:id` | Remove product (admin) |
| POST | `/api/products/:id/reviews` | Add review |

### Cart
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/cart` | Get user cart |
| POST | `/api/cart/add` | Add item to cart |
| PUT | `/api/cart/update/:itemId` | Update quantity |
| DELETE | `/api/cart/remove/:itemId` | Remove item |
| POST | `/api/cart/coupon` | Apply coupon |
| DELETE | `/api/cart/coupon` | Remove coupon |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/orders` | Place order |
| GET | `/api/orders/my` | My orders |
| GET | `/api/orders/:id` | Order details |
| PUT | `/api/orders/:id/cancel` | Cancel order |
| GET | `/api/orders` | All orders (admin) |
| PUT | `/api/orders/:id/status` | Update status (admin) |

### Wishlist
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/wishlist` | Get wishlist |
| POST | `/api/wishlist/add` | Add to wishlist |
| DELETE | `/api/wishlist/remove/:productId` | Remove from wishlist |
| POST | `/api/wishlist/move-to-cart/:productId` | Move to cart |

### Users / Profile
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/profile` | Get profile |
| PUT | `/api/users/profile` | Update profile |
| POST | `/api/users/address` | Add address |
| PUT | `/api/users/address/:id` | Update address |
| DELETE | `/api/users/address/:id` | Delete address |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/dashboard` | Dashboard stats |
| GET | `/api/admin/coupons` | List coupons |
| POST | `/api/admin/coupons` | Create coupon |
| PUT | `/api/admin/coupons/:id` | Update coupon |
| DELETE | `/api/admin/coupons/:id` | Delete coupon |
| GET | `/api/users/admin/all` | All users |
| PUT | `/api/users/admin/:id/status` | Toggle user status |

### Contact
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/contact` | Submit contact form |
| GET | `/api/contact/admin` | All messages (admin) |

---

## 🎯 Features

- **Auth:** JWT login/signup, admin login, password change
- **Products:** Full CRUD, search, filter by category/brand/price/discount, sort, pagination, reviews & ratings
- **Cart:** Add/remove/update items, coupon codes, price breakdown
- **Orders:** Place orders, order history, cancel orders, admin status updates
- **Wishlist:** Save items, move to cart
- **Profile:** Edit info, manage addresses, view recent orders
- **Admin Dashboard:** Revenue stats, recent orders, top products
- **Admin Orders:** View all orders, update status
- **Admin Products:** View inventory, remove products
- **Admin Customers:** View users, activate/deactivate
- **Contact:** Submit support messages
