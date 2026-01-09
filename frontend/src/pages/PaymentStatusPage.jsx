import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import '../styles/CartPage.css';

const PaymentStatusPage = () => {
  const [searchParams] = useSearchParams();
  const { clearCart } = useCart();
  const [status, setStatus] = useState('loading');
  const [sessionId, setSessionId] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const session_id = searchParams.get('session_id');
    const success = searchParams.get('success');
    const cancel = searchParams.get('cancel');

    if (cancel) {
      setStatus('cancelled');
      return;
    }

    if (!session_id && !success) {
      setStatus('cancelled');
      return;
    }

    setSessionId(session_id);

    // Verify payment status with backend
    const verifyPayment = async () => {
      try {
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
        const response = await fetch(`${API_URL}/api/orders/payment-status`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId: session_id }),
        });

        const data = await response.json();

        if (data.paymentStatus === 'paid') {
          setStatus('success');
          clearCart(); // Clear cart after successful payment
        } else if (data.paymentStatus === 'unpaid' || data.paymentStatus === 'open') {
          setStatus('pending');
        } else {
          setStatus('failed');
          setError(data.message || 'Payment verification failed');
        }
      } catch (err) {
        console.error('Error verifying payment:', err);
        setStatus('failed');
        setError('Error verifying payment. Please contact support.');
      }
    };

    if (session_id) {
      verifyPayment();
    }
  }, [searchParams, clearCart]);

  return (
    <div className="cart-page">
      <div className="payment-status-container">
        {status === 'loading' && (
          <div className="status-card loading">
            <h2>Processing Payment...</h2>
            <div className="spinner"></div>
            <p>Please wait while we verify your payment</p>
          </div>
        )}

        {status === 'success' && (
          <div className="status-card success">
            <div className="status-icon success-icon">✓</div>
            <h2>Payment Successful!</h2>
            <p className="success-message">
              Thank you for your purchase. Your order has been confirmed.
            </p>
            <div className="order-details">
              <p>
                <strong>Session ID:</strong> {sessionId.substring(0, 20)}...
              </p>
              <p>
                A confirmation email has been sent to your registered email address.
              </p>
            </div>
            <div className="status-actions">
              <Link to="/orders" className="continue-shopping-btn success-btn">
                View Orders
              </Link>
              <Link to="/" className="continue-shopping-btn">
                Continue Shopping
              </Link>
            </div>
          </div>
        )}

        {status === 'pending' && (
          <div className="status-card pending">
            <div className="status-icon pending-icon">⏳</div>
            <h2>Payment Pending</h2>
            <p className="pending-message">
              Your payment is being processed. This may take a few moments.
            </p>
            <div className="status-actions">
              <button
                onClick={() => window.location.reload()}
                className="continue-shopping-btn"
              >
                Refresh Status
              </button>
              <Link to="/cart" className="continue-shopping-btn">
                Back to Cart
              </Link>
            </div>
          </div>
        )}

        {status === 'cancelled' && (
          <div className="status-card cancelled">
            <div className="status-icon cancelled-icon">⊘</div>
            <h2>Payment Cancelled</h2>
            <p className="cancelled-message">
              You have cancelled the payment. Your cart is still saved.
            </p>
            <div className="status-actions">
              <Link to="/cart" className="continue-shopping-btn">
                Back to Cart
              </Link>
              <Link to="/" className="continue-shopping-btn">
                Continue Shopping
              </Link>
            </div>
          </div>
        )}

        {status === 'failed' && (
          <div className="status-card failed">
            <div className="status-icon failed-icon">✕</div>
            <h2>Payment Failed</h2>
            <p className="failed-message">
              {error || 'Your payment could not be processed. Please try again.'}
            </p>
            <div className="status-actions">
              <Link to="/cart" className="continue-shopping-btn failed-btn">
                Try Again
              </Link>
              <Link to="/" className="continue-shopping-btn">
                Continue Shopping
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentStatusPage;
