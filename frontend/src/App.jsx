import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { CartProvider } from './context/CartContext';
import Header from './components/Header';
import Footer from './components/Footer';
import ProductPage from './pages/ProductPage.jsx';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import PaymentStatusPage from './pages/PaymentStatusPage';
import OrderPage from './pages/OrderPage';
import './App.css';

// Initialize Stripe with public key - handle missing key gracefully
const stripeKey = import.meta.env.VITE_STRIPE_PUBLIC_KEY;
const stripePromise = stripeKey && stripeKey !== 'pk_test_your_stripe_public_key_here' 
  ? loadStripe(stripeKey)
  : null;

function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
          <Header />
          {stripePromise ? (
            <Elements stripe={stripePromise}>
              <main style={{ flex: 1 }}>
                <Routes>
                  <Route path="/" element={<ProductPage />} />
                  <Route path="/cart" element={<CartPage />} />
                  <Route path="/checkout" element={<CheckoutPage />} />
                  <Route path="/payment-status" element={<PaymentStatusPage />} />
                  <Route path="/orders" element={<OrderPage />} />
                </Routes>
              </main>
            </Elements>
          ) : (
            <main style={{ flex: 1 }}>
              <Routes>
                <Route path="/" element={<ProductPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/payment-status" element={<PaymentStatusPage />} />
                <Route path="/orders" element={<OrderPage />} />
              </Routes>
            </main>
          )}
          <Footer />
        </div>
      </BrowserRouter>
    </CartProvider>
  );
}

export default App;
