# Fragranzia Storefront & Admin Panel (Client) 🌸

This directory contains the React-based frontend of **Fragranzia** built using **Vite**, **TailwindCSS**, and **React Router v7**.

For full-stack setup instructions and the backend configuration, please refer to the [Root README.md](../README.md).

---

## 🚀 Frontend Quick Start

### ⚙️ Prerequisites
Ensure Node.js is installed on your machine.

### 📦 Installation
In this directory, install the package dependencies:
```bash
npm install
```

### 💻 Running Locally
To launch the Vite development server with Hot Module Replacement (HMR):
```bash
npm run dev
```
By default, the client application will run at [http://localhost:5173](http://localhost:5173).

### 🛠️ Building for Production
To bundle and optimize the application assets for production deployment:
```bash
npm run build
```
The built assets will be located in the `dist/` directory.

---

## 📁 Src Directory Structure

* **`components/`**
  * `admin/`: Reusable components for dashboard statistics, order lists, and customer tables.
  * `client/`: Customer-facing components (e.g. Header, Footer, Hero, ProductCards).
  * `shared/`: Generic icons, custom inputs, loading spinners, and layout wrappers.
* **`context/`**
  * `AuthContext.jsx`: Manages global login states, user profiles, and JWT tokens.
  * `CartContext.jsx`: Handles local cart operations synced with the backend databases.
  * `WishlistContext.jsx`: Handles user-saved product favorites.
* **`pages/`**
  * `client/`: Pages accessible to customers (Homepage, Product catalogs, Cart details, Address book, Payment simulator, Profile).
  * `admin/`: Pages restricted to Admin role (Dashboard metrics, orders, customer registries, categories, product creators).
* **`utils/`**
  * Custom formatting scripts, constants, and helper logic.
* **`axios.jsx`**
  * Configuration wrapper for standard and private Axios instances connected to `import.meta.env.VITE_BACKEND_URL`.

---

## 🔒 Environment Variable Configuration
If you deploy the application or need to target a custom API endpoint, create a `.env` file in this folder:
```env
VITE_BACKEND_URL=https://your-backend-api.vercel.app
```
*(If left empty, requests will fall back to `http://localhost:5000`)*.
