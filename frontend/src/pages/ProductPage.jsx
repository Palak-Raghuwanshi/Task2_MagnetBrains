import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import '../styles/ProductPage.css';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const [quantity, setQuantity] = React.useState(1);
  const [imgSrc, setImgSrc] = useState(product?.image || 'https://via.placeholder.com/300x300?text=Product');
  const placeholder = 'https://via.placeholder.com/300x300?text=Product+Image';

  useEffect(() => {
    // Use the image URL from the product
    if (product?.image && product.image.trim() !== '') {
      setImgSrc(product.image);
    } else {
      setImgSrc(placeholder);
    }
  }, [product]);

  const handleImgError = () => {
    // If image fails to load, use placeholder
    if (imgSrc !== placeholder) {
      setImgSrc(placeholder);
    }
  };

  const handleAddToCart = () => {
    addToCart(product._id, quantity, product);
    setQuantity(1);
  };

  const displayPrice =
    typeof product.price === 'number' && product.price > 1000
      ? (product.price / 100).toFixed(2)
      : (Number(product.price) || 0).toFixed(2);

  return (
    <div className="product-card">
      <div className="product-image">
        <img 
          src={imgSrc} 
          alt={product.name} 
          onError={handleImgError}
        />
      </div>
      <div className="product-info">
        <h3>{product.name}</h3>
        <p className="product-description">{product.description}</p>
        <div className="product-price">₹{displayPrice}</div>
        <div className="product-actions">
          <input
            type="number"
            min="1"
            max={product.quantity}
            value={quantity}
            onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
            className="quantity-input"
          />
          <button
            onClick={handleAddToCart}
            disabled={product.quantity === 0}
            className="add-to-cart-btn"
          >
            {product.quantity === 0 ? 'Out of Stock' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  );
};

const ProductPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
        const response = await fetch(`${API_URL}/api/products`);
        
        if (!response.ok) {
          throw new Error('Failed to fetch products');
        }
        
        const data = await response.json();
        setProducts(data);
      } catch (err) {
        setError(err.message || 'An error occurred while fetching products');
        console.error('Error fetching products:', err);
        
        // Fallback sample products for demo
        setProducts([
          {
            _id: '1',
            name: 'Laptop',
            description: 'High-performance laptop for work and gaming',
            price: 89999,
            quantity: 5,
            image: '/images/laptop.jpg'
          },
          {
            _id: '2',
            name: 'Phone',
            description: 'Latest smartphone with excellent camera',
            price: 49999,
            quantity: 10,
            image: '/images/phone.jpg'
          },
          {
            _id: '3',
            name: 'Headphones',
            description: 'Wireless headphones with noise cancellation',
            price: 5999,
            quantity: 15,
            image: '/images/headphones.jpg'
          },
          {
            _id: '4',
            name: 'Tablet',
            description: 'Portable tablet for entertainment and productivity',
            price: 35999,
            quantity: 8,
            image: '/images/tablet.jpg'
          },
          {
            _id: '5',
            name: 'Smart Watch',
            description: 'Feature-rich smartwatch with health tracking',
            price: 19999,
            quantity: 12,
            image: '/images/smartwatch.jpg'
          },
          {
            _id: '6',
            name: 'Keyboard',
            description: 'Mechanical keyboard with RGB lighting',
            price: 8999,
            quantity: 20,
            image: '/images/keyboard.jpg'
          },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  if (loading) {
    return (
      <div className="product-page">
        <div className="loading">Loading products...</div>
      </div>
    );
  }

  return (
    <div className="product-page">
      <div className="product-page-header">
        <h2>Our Products</h2>
        <p>Browse and add items to your cart</p>
      </div>
      
      {error && <div className="error-message">{error}</div>}
      
      <div className="products-grid">
        {products.length > 0 ? (
          products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))
        ) : (
          <div className="no-products">No products available</div>
        )}
      </div>
    </div>
  );
};

export default ProductPage;
