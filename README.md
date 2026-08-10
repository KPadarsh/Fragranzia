# Fragranzia 🌸

Fragranzia (also known as Fragranzy) is a premium, full-stack fragrance e-commerce web application. Built using the **MERN** stack (MongoDB, Express, React, Node.js) and styled with **TailwindCSS**, it features a modern storefront for customers and a comprehensive management panel for administrators.

---

## 🌟 Key Features

### 👤 Customer Experience
- **Fluid & Responsive UI:** Modern aesthetics using TailwindCSS, Lucide Icons, and React Icons.
- **Authentication System:** Secure email/password login and signup, plus integrated **Google OAuth** login.
- **Interactive Storefront:**
  - Browse perfume catalog filtered by categories.
  - View individual fragrance profiles with pricing, discounts, description, and status.
  - Search and filter products dynamically.
- **Shopping Cart & Wishlist:** Persistent shopping cart (backed by database) and favorites wishlist.
- **Address Book Management:** Full CRUD capabilities for managing multiple billing/shipping addresses with default address selection.
- **Simulated Checkout Flow:** Multi-method payment simulator (Google Pay, Cash on Delivery, Paytm, Credit/Debit Card, Netbanking) with custom shipping, discount, and order totals calculator.
- **Order History:** Real-time tracking of order history and order statuses.

### 🛡️ Admin Dashboard & Management
- **Statistics Dashboard:** Overview of total sales/revenue, total order count, registered customer database, and active catalog products.
- **Product Catalog CRUD:** Create, read, update, and delete perfume listings.
- **Category CRUD:** Organize fragrances into custom fragrance categories.
- **Order Management Console:** View all client orders, inspect detailed order breakdowns, and update logistics status (`Pending`, `Processing`, `Shipped`, `Delivered`, `Cancelled`).
- **Customer Administration:** View registered users, check their details, and toggle accounts (`isBlocked`) to restrict/grant platform access.
- **Cloud Image Uploads:** Seamless media uploads for products via **Multer** and **Cloudinary** integration.

---

## 🛠️ Technology Stack

### Frontend
* **Core:** React 19, Vite
* **Routing:** React Router DOM (v7)
* **Styling:** TailwindCSS (v3), PostCSS, Autoprefixer
* **Icons:** Lucide React, React Icons
* **API Client:** Axios
* **Notifications:** React Hot Toast

### Backend
* **Runtime:** Node.js
* **Framework:** Express (v5)
* **Database:** MongoDB via Mongoose
* **Authentication:** JSON Web Tokens (JWT), Google Auth Library, BcryptJS
* **File Uploads:** Multer, Multer-Storage-Cloudinary, Cloudinary SDK

---

## 📂 Project Structure

```text
fragranzy/
├── client/                 # React Frontend (Vite)
│   ├── public/             # Static public assets
│   ├── src/
│   │   ├── assets/         # App assets (images, logos)
│   │   ├── components/     # Reusable components (admin, client, shared UI)
│   │   ├── context/        # Context APIs (Auth, Cart, Wishlist)
│   │   ├── hooks/          # Custom react hooks
│   │   ├── pages/          # Page components (client-side & admin-side)
│   │   ├── utils/          # Helper utilities
│   │   ├── App.jsx         # App router configuration
│   │   ├── axios.jsx       # Axios instance & interceptors
│   │   └── main.jsx        # App entry point & OAuth wrapper
│   ├── package.json
│   ├── tailwind.config.js
│   └── vercel.json         # Vercel frontend deployment settings
│
├── server/                 # Express Backend (Node.js)
│   ├── config/             # Database connection configuration
│   ├── controllers/        # Request handling logic (Auth, Products, Orders, etc.)
│   ├── middleware/         # Auth verification & upload handlers
│   ├── models/             # Mongoose Schemas (User, Product, Order, Address, Category)
│   ├── routes/             # REST API endpoint definitions
│   ├── uploads/            # Local uploads fallback directory
│   ├── server.js           # Server entrance script
│   ├── package.json
│   └── vercel.json         # Vercel backend deployment settings
```

---

## 🚀 Getting Started

### Prerequisites
Make sure you have the following installed on your machine:
* [Node.js](https://nodejs.org/) (v16 or higher recommended)
* [MongoDB](https://www.mongodb.com/) (Local server or MongoDB Atlas URI)
* [Cloudinary](https://cloudinary.com/) (For storing product images)

---

### Environment Variables

#### 1. Backend (`server/.env`)
Create a `.env` file in the `server` directory and add the following keys:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_token

# Google OAuth Integration
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Cloudinary Credentials
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

#### 2. Frontend (`client/.env`)
Create a `.env` file in the `client` directory (optional, default is `http://localhost:5000`):
```env
VITE_BACKEND_URL=your_backend_api_url
```

---

### Installation Steps

#### 📦 1. Clone the repository
```bash
git clone <repository-url>
cd fragranzy
```

#### ⚙️ 2. Set up the Backend
```bash
cd server
npm install
# Start server in development mode (using nodemon)
npm run dev
```

#### 💻 3. Set up the Frontend
```bash
cd ../client
npm install
# Start Vite development server
npm run dev
```

---

## 📡 API Endpoints

### Authentication & Users
| Method | Endpoint | Description | Auth Required |
|:---|:---|:---|:---|
| POST | `/api/auth/register` | Register a new customer account | No |
| POST | `/api/auth/login` | Email/Password login | No |
| POST | `/api/auth/google` | Google OAuth verification | No |
| GET | `/api/users/profile` | Retrieve authenticated user profile | Yes |
| PUT | `/api/users/profile` | Update user profile data | Yes |

### Products & Categories
| Method | Endpoint | Description | Auth Required |
|:---|:---|:---|:---|
| GET | `/api/products` | Retrieve all active products | No |
| GET | `/api/products/:id` | Get details of a single product | No |
| POST | `/api/products` | Create a new product (with image upload) | Yes (Admin) |
| PUT | `/api/products/:id` | Update product details | Yes (Admin) |
| DELETE | `/api/products/:id` | Remove a product | Yes (Admin) |
| GET | `/api/categories` | Retrieve all product categories | No |
| POST | `/api/categories` | Create a category | Yes (Admin) |

### Cart & Wishlist
| Method | Endpoint | Description | Auth Required |
|:---|:---|:---|:---|
| GET | `/api/cart` | Get current user's cart | Yes |
| POST | `/api/cart` | Add / Update items in cart | Yes |
| DELETE | `/api/cart/:productId` | Remove item from cart | Yes |
| GET | `/api/wishlist` | View user wishlist items | Yes |
| POST | `/api/wishlist` | Add / Remove item toggle from wishlist | Yes |

### Addresses & Orders
| Method | Endpoint | Description | Auth Required |
|:---|:---|:---|:---|
| GET | `/api/addresses` | Fetch user address list | Yes |
| POST | `/api/addresses` | Save new delivery address | Yes |
| PUT | `/api/addresses/:id`| Update existing address | Yes |
| DELETE | `/api/addresses/:id`| Delete address entry | Yes |
| GET | `/api/orders` | Get user order history (or all orders for Admin)| Yes |
| POST | `/api/orders` | Create a new purchase order | Yes |
| PUT | `/api/orders/:id/status`| Update logistics status of an order | Yes (Admin) |

---

## ☁️ Deployment

This project is pre-configured for simple deployment on **Vercel** with corresponding `vercel.json` instructions.

### Deplaying Server (Backend)
1. Install Vercel CLI: `npm i -g vercel`
2. Run `vercel` in the `server` directory.
3. Configure your Environment Variables in the Vercel Dashboard dashboard matching the keys in `server/.env`.

### Deploying Client (Frontend)
1. Run `vercel` in the `client` directory.
2. In the Vercel project settings, set `VITE_BACKEND_URL` to point to your live deployed backend URL.

---

## 📝 License
This project is open source and available under the [MIT License](LICENSE).
