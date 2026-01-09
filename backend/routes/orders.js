const express = require("express");
const Stripe = require("stripe");
const Order = require("../models/Order");
const router = express.Router();

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// Create Stripe checkout session
router.post("/create-checkout-session", async (req, res) => {
  try {
    const { items, customerInfo } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: "No items in cart" });
    }

    // Calculate totals
    const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const gst = subtotal * 0.18;
    const total = subtotal + gst;

    // Create line items for Stripe
    const lineItems = items.map((item) => ({
      price_data: {
        currency: "inr",
        product_data: {
          name: item.name,
          metadata: {
            productId: item.productId,
          },
        },
        unit_amount: Math.round(item.price), // Stripe expects amount in smallest unit (paise for INR)
      },
      quantity: item.quantity,
    }));

    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      line_items: lineItems,
      mode: "payment",
      success_url: `${process.env.FRONTEND_URL || "http://localhost:3000"}/payment-status?session_id={CHECKOUT_SESSION_ID}&success=true`,
      cancel_url: `${process.env.FRONTEND_URL || "http://localhost:3000"}/payment-status?cancel=true`,
      customer_email: customerInfo.email,
      metadata: {
        customerName: customerInfo.name,
        customerPhone: customerInfo.phone,
        customerAddress: customerInfo.address,
        customerEmail: customerInfo.email,
        itemsJson: JSON.stringify(items),
        subtotal: subtotal.toString(),
        gst: Math.round(gst).toString(),
        total: Math.round(total).toString(),
      },
    });

    // Create order record in database with pending status
    const order = await Order.create({
      sessionId: session.id,
      customerName: customerInfo.name,
      customerEmail: customerInfo.email,
      customerPhone: customerInfo.phone,
      customerAddress: customerInfo.address,
      items: items.map((item) => ({
        productId: item.productId,
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        total: item.price * item.quantity,
      })),
      subtotal: subtotal,
      gst: Math.round(gst),
      total: Math.round(total),
      paymentStatus: 'pending',
      orderStatus: 'pending',
      stripeMetadata: session.metadata,
    });

    console.log('Order created:', order._id);
    res.json({ url: session.url, orderId: order._id });
  } catch (error) {
    console.error("Error creating checkout session:", error);
    res.status(500).json({ message: error.message || "Failed to create checkout session" });
  }
});

// Get payment status
router.post("/payment-status", async (req, res) => {
  try {
    const { sessionId } = req.body;

    if (!sessionId) {
      return res.status(400).json({ message: "Session ID required" });
    }

    // Retrieve session from Stripe
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    // Update order in database
    const order = await Order.findOneAndUpdate(
      { sessionId: sessionId },
      {
        transactionId: session.payment_intent,
        paymentStatus: session.payment_status === 'paid' ? 'paid' : session.payment_status === 'unpaid' ? 'failed' : 'pending',
        orderStatus: session.payment_status === 'paid' ? 'confirmed' : 'pending',
      },
      { new: true }
    );

    if (!order) {
      console.warn(`Order not found for session: ${sessionId}`);
    } else {
      console.log(`Order updated: ${order._id}, Status: ${order.paymentStatus}`);
    }

    res.json({
      paymentStatus: session.payment_status,
      status: session.status,
      customerEmail: session.customer_email,
      orderId: order ? order._id : null,
      metadata: session.metadata,
    });
  } catch (error) {
    console.error("Error retrieving session:", error);
    res.status(500).json({ message: error.message || "Failed to retrieve payment status" });
  }
});

// Get all orders for a customer
router.get("/customer/:email", async (req, res) => {
  try {
    const { email } = req.params;

    const orders = await Order.find({ customerEmail: email })
      .sort({ createdAt: -1 })
      .lean();

    res.json(orders);
  } catch (error) {
    console.error("Error fetching customer orders:", error);
    res.status(500).json({ message: error.message || "Failed to fetch orders" });
  }
});

// Get single order by ID
router.get("/:orderId", async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findById(orderId).lean();

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json(order);
  } catch (error) {
    console.error("Error fetching order:", error);
    res.status(500).json({ message: error.message || "Failed to fetch order" });
  }
});

// Stripe webhook handler
router.post("/webhook", express.raw({ type: "application/json" }), async (req, res) => {
  const sig = req.headers["stripe-signature"];
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!endpointSecret) {
    console.warn("Webhook endpoint secret not configured");
    return res.status(400).send("Webhook endpoint secret required");
  }

  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
  } catch (err) {
    console.error("Webhook signature verification failed:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  console.log("Webhook event:", event.type);

  try {
    // Handle different Stripe events
    switch (event.type) {
      case "checkout.session.completed":
        await handleCheckoutSessionCompleted(event.data.object);
        break;
      case "payment_intent.succeeded":
        await handlePaymentIntentSucceeded(event.data.object);
        break;
      case "payment_intent.payment_failed":
        await handlePaymentIntentFailed(event.data.object);
        break;
      case "charge.refunded":
        await handleChargeRefunded(event.data.object);
        break;
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    res.json({ received: true });
  } catch (error) {
    console.error("Error processing webhook:", error);
    res.status(500).json({ error: error.message });
  }
});

// Webhook handlers
async function handleCheckoutSessionCompleted(session) {
  console.log("Checkout session completed:", session.id);

  const order = await Order.findOneAndUpdate(
    { sessionId: session.id },
    {
      transactionId: session.payment_intent,
      paymentStatus: "paid",
      orderStatus: "confirmed",
    },
    { new: true }
  );

  if (order) {
    console.log(`Order confirmed: ${order._id}, Email: ${order.customerEmail}`);
    // Here you can send confirmation email, trigger inventory updates, etc.
  }
}

async function handlePaymentIntentSucceeded(paymentIntent) {
  console.log("Payment intent succeeded:", paymentIntent.id);

  const order = await Order.findOneAndUpdate(
    { transactionId: paymentIntent.id },
    {
      paymentStatus: "paid",
      orderStatus: "confirmed",
    },
    { new: true }
  );

  if (order) {
    console.log(`Order payment confirmed: ${order._id}`);
  }
}

async function handlePaymentIntentFailed(paymentIntent) {
  console.log("Payment intent failed:", paymentIntent.id);

  const order = await Order.findOneAndUpdate(
    { transactionId: paymentIntent.id },
    {
      paymentStatus: "failed",
      orderStatus: "cancelled",
    },
    { new: true }
  );

  if (order) {
    console.log(`Order payment failed: ${order._id}, Email: ${order.customerEmail}`);
    // Here you can send failure notification email
  }
}

async function handleChargeRefunded(charge) {
  console.log("Charge refunded:", charge.id);

  const order = await Order.findOneAndUpdate(
    { transactionId: charge.payment_intent },
    {
      paymentStatus: "cancelled",
      orderStatus: "cancelled",
      notes: `Refunded on ${new Date().toISOString()}`,
    },
    { new: true }
  );

  if (order) {
    console.log(`Order refunded: ${order._id}, Email: ${order.customerEmail}`);
  }
}

module.exports = router;
