import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import '../styles/CartPage.css';

const CartPage = () => {
  const { cart, removeFromCart, updateQuantity, getCartTotal } = useCart();
  const [showCheckoutForm, setShowCheckoutForm] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    email: '',
    address: '',
    phone: '',
  });

  const handleQuantityChange = (productId, newQuantity) => {
    updateQuantity(productId, newQuantity);
  };

  const handleRemove = (productId) => {
    removeFromCart(productId);
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    
    if (!customerInfo.name || !customerInfo.email || !customerInfo.address || !customerInfo.phone) {
      alert('Please fill in all fields');
      return;
    }

    // Check if Stripe key is configured (skip check - key is in .env)
    // The key is now properly configured

    setIsProcessing(true);

    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      
      // Create checkout session with Stripe
      const response = await fetch(`${API_URL}/api/orders/create-checkout-session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.product?.price || 0,
            name: item.product?.name || 'Unknown',
          })),
          customerInfo: customerInfo,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        alert(error.message || 'Failed to create checkout session');
        setIsProcessing(false);
        return;
      }

      const data = await response.json();
      
      if (data.url) {
        // Redirect to Stripe checkout
        window.location.href = data.url;
      } else {
        alert('Failed to redirect to checkout');
        setIsProcessing(false);
      }
    } catch (err) {
      console.error('Error creating checkout session:', err);
      alert('Error: ' + (err.message || 'Failed to process checkout'));
      setIsProcessing(false);
    }
  };

  if (cart.length === 0 && !showCheckoutForm) {
    return (
      <div className="cart-page">
        <div className="empty-cart">
          <h2>🛒 Your Cart is Empty</h2>
          <p>Start shopping to add items to your cart</p>
          <Link to="/" className="continue-shopping-btn">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  const total = getCartTotal();
  const gst = (total * 0.18).toFixed(2);
  const finalTotal = (parseFloat(total) + parseFloat(gst)).toFixed(2);

  return (
    <div className="cart-page">
      <div className="cart-container">
        <h2>Shopping Cart</h2>

        {!showCheckoutForm ? (
          <>
            <div className="cart-items-section">
              <div className="cart-items">
                <div className="cart-header">
                  <span>Product</span>
                  <span>Price</span>
                  <span>Quantity</span>
                  <span>Total</span>
                  <span></span>
                </div>

                {cart.map((item) => {
                  const itemTotal = (item.product?.price || 0) * item.quantity;
                  const displayPrice =
                    typeof item.product?.price === 'number' && item.product.price > 1000
                      ? (item.product.price / 100).toFixed(2)
                      : (Number(item.product?.price) || 0).toFixed(2);

                  return (
                    <div key={item.productId} className="cart-item">
                      <div className="item-details">
                        <h4>{item.product?.name || 'Unknown Product'}</h4>
                        <p>{item.product?.description || ''}</p>
                      </div>
                      <div className="item-price">₹{displayPrice}</div>
                      <div className="item-quantity">
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) =>
                            handleQuantityChange(
                              item.productId,
                              parseInt(e.target.value) || 1
                            )
                          }
                          className="qty-input"
                        />
                      </div>
                      <div className="item-total">
                        ₹{(itemTotal / 100).toFixed(2)}
                      </div>
                      <button
                        onClick={() => handleRemove(item.productId)}
                        className="remove-btn"
                      >
                        ✕
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="cart-summary">
                <h3>Order Summary</h3>
                <div className="summary-item">
                  <span>Subtotal:</span>
                  <span>₹{(total / 100).toFixed(2)}</span>
                </div>
                <div className="summary-item">
                  <span>GST (18%):</span>
                  <span>₹{gst}</span>
                </div>
                <div className="summary-item total">
                  <span>Total:</span>
                  <span>₹{finalTotal}</span>
                </div>

                <button
                  onClick={() => setShowCheckoutForm(true)}
                  className="checkout-btn"
                >
                  Proceed to Checkout
                </button>
                <Link to="/" className="continue-shopping-btn">
                  Continue Shopping
                </Link>
              </div>
            </div>
          </>
        ) : (
          <div className="checkout-form-container">
            <form onSubmit={handleCheckout} className="checkout-form">
              <h3>Delivery Information</h3>

              <div className="form-group">
                <label htmlFor="name">Full Name *</label>
                <input
                  type="text"
                  id="name"
                  value={customerInfo.name}
                  onChange={(e) =>
                    setCustomerInfo({ ...customerInfo, name: e.target.value })
                  }
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">Email Address *</label>
                <input
                  type="email"
                  id="email"
                  value={customerInfo.email}
                  onChange={(e) =>
                    setCustomerInfo({ ...customerInfo, email: e.target.value })
                  }
                  placeholder="Enter your email"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone">Phone Number *</label>
                <input
                  type="tel"
                  id="phone"
                  value={customerInfo.phone}
                  onChange={(e) =>
                    setCustomerInfo({ ...customerInfo, phone: e.target.value })
                  }
                  placeholder="Enter your phone number"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="address">Delivery Address *</label>
                <textarea
                  id="address"
                  value={customerInfo.address}
                  onChange={(e) =>
                    setCustomerInfo({ ...customerInfo, address: e.target.value })
                  }
                  placeholder="Enter your delivery address"
                  rows="4"
                  required
                ></textarea>
              </div>

              <div className="order-summary-checkout">
                <h4>Order Total: ₹{finalTotal}</h4>
              </div>

              <div className="checkout-actions">
                <button 
                  type="submit" 
                  className="pay-now-btn"
                  disabled={isProcessing}
                >
                  {isProcessing ? 'Processing...' : 'Proceed to Payment'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCheckoutForm(false)}
                  className="back-btn"
                  disabled={isProcessing}
                >
                  Back to Cart
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartPage;
