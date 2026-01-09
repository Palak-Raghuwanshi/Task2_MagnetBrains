import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/CartPage.css';

const OrderPage = () => {
  return (
    <div className="cart-page">
      <div className="cart-container">
        <div className="empty-cart">
          <h2>📦 Your Orders</h2>
          <p>You haven't placed any orders yet.</p>
          <Link to="/" className="continue-shopping-btn">
            Start Shopping
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderPage;
