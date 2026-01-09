import React, { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';

const STRIPE_KEY = import.meta.env.VITE_STRIPE_PUBLIC_KEY;
const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api';
const stripePromise = loadStripe(STRIPE_KEY);

const CheckoutForm = ({ sessionId }) => {
  const stripe = useStripe();
  const elements = useElements();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [processing, setProcessing] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setProcessing(true);
    setMessage('');

    try {
      // 1) create (or reuse) PaymentIntent on backend
      const piRes = await fetch(`${API_URL}/orders/create-payment-intent`, { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ sessionId }) });
      const piData = await piRes.json();
      console.log('create-payment-intent response:', piRes.status, piData);
      if (!piRes.ok) {
        setMessage(piData.message || 'Failed to create payment intent');
        setProcessing(false);
        return;
      }
      const clientSecret = piData.clientSecret;

      // 2) confirm payment on client using Stripe Elements
      const card = elements.getElement(CardElement);
      const confirmRes = await stripe.confirmCardPayment(clientSecret, {
        payment_method: { card, billing_details: { name, email } },
      });
      console.log('confirmCardPayment result:', confirmRes);

      if (confirmRes.error) {
        setMessage(confirmRes.error.message || 'Payment failed');
        setProcessing(false);
        return;
      }

      const paymentIntent = confirmRes.paymentIntent;
      if (paymentIntent && paymentIntent.status === 'succeeded') {
        // 3) notify backend to finalize the order (optional, server also handles webhooks)
        await fetch(`${API_URL}/orders/confirm-payment`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            paymentIntentId: paymentIntent.id,
            customerName: name,
            customerEmail: email,
          }),
        });

        setMessage('Payment successful. Thank you!');
      } else {
        setMessage('Payment not completed. Status: ' + (paymentIntent?.status || 'unknown'));
      }
    } catch (err) {
      console.error(err);
      setMessage('Payment error: ' + (err.message || err));
    } finally {
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: 520 }}>
      <label>
        Name
        <input value={name} onChange={(e) => setName(e.target.value)} required />
      </label>
      <label>
        Email
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </label>
      <label>
        Card details
        <div style={{ padding: 12, border: '1px solid #ccc', borderRadius: 4 }}>
          <CardElement options={{ hidePostalCode: true }} />
        </div>
      </label>
      <button type="submit" disabled={!stripe || processing} style={{ marginTop: 12 }}>
        {processing ? 'Processing…' : 'Pay'}
      </button>
      {message && <p>{message}</p>}
    </form>
  );
};

export default function CheckoutPayment({ sessionId }) {
  return (
    <Elements stripe={stripePromise}>
      <CheckoutForm sessionId={sessionId} />
    </Elements>
  );
}