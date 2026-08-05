import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import axios from 'axios'
import { CartProvider } from './context/cart/CartContext.jsx'
import { WishlistProvider } from './context/wishlist/WishlistContext.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { Toaster } from 'react-hot-toast'
import { GoogleOAuthProvider } from '@react-oauth/google'

const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

axios.interceptors.request.use((config) => {
  if (config.url && config.url.startsWith('/')) {
    config.url = `${backendUrl}${config.url}`;
  }
  return config;
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <GoogleOAuthProvider clientId="1079429540681-vpkppp4b5v9sfltc9lv36fa1tirn1nli.apps.googleusercontent.com">
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <Toaster position="bottom-right" reverseOrder={false} />
              <App />
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </GoogleOAuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
