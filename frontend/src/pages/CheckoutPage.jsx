import React from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import '../styles/CartPage.css';

const CheckoutPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const stripe = useStripe();
  const elements = useElements();

  const [processing, setProcessing] = React.useState(false);
  const [message, setMessage] = React.useState('');

  const orderData = location.state?.orderData;

  if (!orderData) {
    return (
      <div className="cart-page">
        <div className="empty-cart">
          <h2>No order data found</h2>
          <p>Please go back to your cart and try again</p>
          <Link to="/cart" className="continue-shopping-btn">
            Back to Cart
          </Link>
        </div>
      </div>
    );
  }

  const handlePayment = async (e) => {
    e.preventDefault();

    if (!stripe || !elements) {
      setMessage('Payment processing not available');
      return;
    }

    setProcessing(true);
    setMessage('');

    try {
      const cardElement = elements.getElement(CardElement);

      // Create payment method
      const { error, paymentMethod } = await stripe.createPaymentMethod({
        type: 'card',
        card: cardElement,
        billing_details: {
          name: orderData.customer.name,
          email: orderData.customer.email,
        },
      });

      if (error) {
        setMessage(error.message);
        setProcessing(false);
        return;
      }

      // Send payment to backend
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const response = await fetch(`${API_URL}/api/orders/create-payment-intent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: Math.round(orderData.total * 100),
          paymentMethodId: paymentMethod.id,
          customerInfo: orderData.customer,
          items: orderData.items,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || 'Payment failed');
        setProcessing(false);
        return;
      }

      setMessage('Payment successful! Order placed.');
      // Redirect to orders page after delay
      setTimeout(() => {
        navigate('/orders');
      }, 2000);
    } catch (err) {
      setMessage('Payment error: ' + (err.message || err));
      setProcessing(false);
    }
  };

  return (
    <div className="cart-page">
      <div className="checkout-form-container">
        <div style={{ marginBottom: '30px' }}>
          <h2>Payment Details</h2>
          <Link to="/cart" className="continue-shopping-btn" style={{ fontSize: '0.9rem' }}>
            ← Back to Cart
          </Link>
        </div>

        <form onSubmit={handlePayment} className="checkout-form">
          <div className="form-group">
            <label>Card Details</label>
            <div
              style={{
                padding: '12px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                background: 'white',
              }}
            >
              <CardElement options={{ hidePostalCode: true }} />
            </div>
          </div>

          <div className="order-summary-checkout">
            <h4>Order Summary</h4>
            <div style={{ textAlign: 'left', marginTop: '15px', fontSize: '0.95rem' }}>
              <div style={{ marginBottom: '10px' }}>
                <strong>Items:</strong>
                <ul style={{ margin: '5px 0', paddingLeft: '20px' }}>
                  {orderData.items.map((item, idx) => (
                    <li key={idx}>
                      {item.name} x {item.quantity} = ₹{(item.price * item.quantity / 100).toFixed(2)}
                    </li>
                  ))}
                </ul>
              </div>
              <div style={{ borderTop: '1px solid #ddd', paddingTop: '10px' }}>
                <div style={{ marginBottom: '5px' }}>
                  Subtotal: ₹{(orderData.total / 100).toFixed(2)}
                </div>
                <div style={{ marginBottom: '10px' }}>
                  GST (18%): ₹{((orderData.total * 0.18) / 100).toFixed(2)}
                </div>
                <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#27ae60' }}>
                  Total: ₹{((orderData.total * 1.18) / 100).toFixed(2)}
                </div>
              </div>
            </div>
          </div>

          {message && (
            <div
              style={{
                padding: '12px',
                marginTop: '15px',
                borderRadius: '4px',
                background: message.includes('successful') ? '#d4edda' : '#f8d7da',
                color: message.includes('successful') ? '#155724' : '#721c24',
                border: message.includes('successful')
                  ? '1px solid #c3e6cb'
                  : '1px solid #f5c6cb',
              }}
            >
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={!stripe || processing}
            className="pay-now-btn"
            style={{ marginTop: '20px' }}
          >
            {processing ? 'Processing...' : 'Pay Now'}
          </button>
        </form>

        <div style={{ marginTop: '30px', padding: '15px', background: '#f9f9f9', borderRadius: '4px' }}>
          <h4 style={{ marginTop: 0 }}>Delivery Information</h4>
          <p>
            <strong>Name:</strong> {orderData.customer.name}
          </p>
          <p>
            <strong>Email:</strong> {orderData.customer.email}
          </p>
          <p>
            <strong>Phone:</strong> {orderData.customer.phone}
          </p>
          <p>
            <strong>Address:</strong> {orderData.customer.address}
          </p>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
