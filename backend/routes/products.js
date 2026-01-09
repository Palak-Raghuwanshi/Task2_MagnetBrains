const express = require("express");
const router = express.Router();

// Mock products data with image URLs
const products = [
  {
    _id: "1",
    name: "Laptop",
    description: "High-performance laptop for work and gaming",
    price: 8999900, // 89,999 INR in paise
    quantity: 5,
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=400&fit=crop&q=80",
  },
  {
    _id: "2",
    name: "Phone",
    description: "Latest smartphone with excellent camera",
    price: 4999900, // 49,999 INR in paise
    quantity: 10,
    image: "https://images.unsplash.com/photo-1592286927505-1fed2f0ce90d?w=400&h=400&fit=crop&q=80",
  },
  {
    _id: "3",
    name: "Headphones",
    description: "Wireless headphones with noise cancellation",
    price: 599900, // 5,999 INR in paise
    quantity: 15,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop&q=80",
  },
  {
    _id: "4",
    name: "Tablet",
    description: "Portable tablet for entertainment and productivity",
    price: 3599900, // 35,999 INR in paise
    quantity: 8,
    image: "https://images.unsplash.com/photo-1591290621087-b5e386da2cbe?w=400&h=400&fit=crop&q=80",
  },
  {
    _id: "5",
    name: "Smart Watch",
    description: "Feature-rich smartwatch with health tracking",
    price: 1999900, // 19,999 INR in paise
    quantity: 12,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop&q=80",
  },
  {
    _id: "6",
    name: "Keyboard",
    description: "Mechanical keyboard with RGB lighting",
    price: 899900, // 8,999 INR in paise
    quantity: 20,
    image: "https://images.unsplash.com/photo-1587829191301-64ad88f9b4fe?w=400&h=400&fit=crop&q=80",
  },
  {
    _id: "7",
    name: "Monitor",
    description: "4K Ultra HD monitor with HDR support",
    price: 2499900, // 24,999 INR in paise
    quantity: 8,
    image: "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=400&h=400&fit=crop&q=80",
  },
  {
    _id: "8",
    name: "Mouse",
    description: "Wireless gaming mouse with precision tracking",
    price: 199900, // 1,999 INR in paise
    quantity: 30,
    image: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=400&h=400&fit=crop&q=80",
  },
  {
    _id: "9",
    name: "Webcam",
    description: "1080p HD webcam for streaming and video calls",
    price: 299900, // 2,999 INR in paise
    quantity: 18,
    image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=400&h=400&fit=crop&q=80",
  },
  {
    _id: "10",
    name: "USB Hub",
    description: "7-port USB 3.0 hub with fast charging",
    price: 149900, // 1,499 INR in paise
    quantity: 25,
    image: "https://images.unsplash.com/photo-1625948515291-69613efd103f?w=400&h=400&fit=crop&q=80",
  },
  {
    _id: "11",
    name: "External SSD",
    description: "1TB portable SSD with lightning-fast speeds",
    price: 699900, // 6,999 INR in paise
    quantity: 14,
    image: "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=400&h=400&fit=crop&q=80",
  },
  {
    _id: "12",
    name: "Charger Cable",
    description: "Fast charging USB-C cable with durable design",
    price: 99900, // 999 INR in paise
    quantity: 50,
    image: "https://images.unsplash.com/photo-1591290621087-3b8f6fe2b3c5?w=400&h=400&fit=crop&q=80",
  },
  {
    _id: "13",
    name: "Screen Protector",
    description: "Tempered glass screen protector for all phones",
    price: 49900, // 499 INR in paise
    quantity: 40,
    image: "https://images.unsplash.com/photo-1606933248051-5ce98adc6ecf?w=400&h=400&fit=crop&q=80",
  },
  {
    _id: "14",
    name: "Phone Stand",
    description: "Adjustable phone holder for desk and car",
    price: 79900, // 799 INR in paise
    quantity: 35,
    image: "https://images.unsplash.com/photo-1559056169-641ef0c8ec21?w=400&h=400&fit=crop&q=80",
  },
];

// Get all products
router.get("/", async (req, res) => {
  try {
    res.json(products);
  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({ message: "Failed to fetch products" });
  }
});

// Get single product by ID
router.get("/:id", async (req, res) => {
  try {
    const product = products.find((p) => p._id === req.params.id);
    
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    
    res.json(product);
  } catch (error) {
    console.error("Error fetching product:", error);
    res.status(500).json({ message: "Failed to fetch product" });
  }
});

module.exports = router;
