# Fragranzia API Server (Backend) 🌸

This directory contains the Express-based REST API backend of **Fragranzia** built using **Node.js**, **MongoDB (Mongoose)**, **JWT**, and **Cloudinary**.

For full-stack setup instructions, see the [Root README.md](../README.md).

---

## 🚀 Backend Quick Start

### ⚙️ Prerequisites
Ensure Node.js and MongoDB (local or Atlas) are accessible.

### 📦 Installation
In this directory, install the package dependencies:
```bash
npm install
```

### 💻 Running Locally
To run the server with `nodemon` for auto-reloading upon file changes:
```bash
npm run dev
```

To run the server in standard production mode:
```bash
npm run start
```
By default, the server runs on [http://localhost:5000](http://localhost:5000).

---

## 🔒 Required Environment Variables (`.env`)
Create a `.env` file in this directory with the following variables:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/fragranzy
JWT_SECRET=your_super_secure_jwt_secret

# Google Authentication
GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_client_secret

# Cloudinary Storage
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

---

## 📂 Core Directories & Architecture

* **`config/`**
  * `db.js`: Establishes connections and handles connection errors for MongoDB Atlas or Local Server.
* **`controllers/`**
  * Contains the controller logic for addressing REST API requests for authentication, shopping carts, addresses, category operations, product catalogs, wishlists, and checkout orders.
* **`middleware/`**
  * `authMiddleware.js`: Validates JWT session tokens and verifies if a user has Admin permissions.
  * `uploadMiddleware.js`: Leverages Multer and Cloudinary interfaces to store uploaded images online.
* **`models/`**
  * Defines structural Schemas using Mongoose (e.g., `User.js`, `Product.js`, `Category.js`, `Address.js`, `Order.js`).
* **`routes/`**
  * Handles URL endpoint routing and hooks controllers to specific HTTP methods (GET, POST, PUT, DELETE).
* **`server.js`**
  * Standard main entrance file setting up middleware configurations, Express route mount points, global error handlers, and the listener on port `5000`.
