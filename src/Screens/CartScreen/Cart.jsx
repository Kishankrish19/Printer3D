import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../supabaseClient';
import './cart.css';
import seedData from '../../database_seed.json';

const Cart = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  
  // Checkout States
  const [isDonating, setIsDonating] = useState(false);
  const donationAmount = 250; // Flat ₹250 donation
  const shippingFee = 150;

  useEffect(() => {
    checkUserAndFetchCart();
  }, []);

  const checkUserAndFetchCart = async () => {
    setLoading(true);
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      navigate('/login');
      return;
    }
    
    setUser(session.user);
    await fetchCartItems(session.user.id);
  };

//   const fetchCartItems = async (userId) => {
//     try {
//       // Fetch cart items and join with the products table
//       const { data, error } = await supabase
//         .from('cart_items')
//         .select(`
//           id,
//           quantity,
//           product_id,
//           products ( id, name, price, image_url )
//         `)
//         .eq('user_id', userId)
//         .order('created_at', { ascending: true });

//       if (error) throw error;
//       setCartItems(data || []);
//     } catch (error) {
//       console.error("Error fetching cart:", error);
//     } finally {
//       setLoading(false);
//     }
//   };





const fetchCartItems = async (userId) => {
  try {
    // 1. Fetch only the cart records (id, quantity, product_id) from Supabase
    const { data: dbCartItems, error } = await supabase
      .from('cart_items')
      .select('id, quantity, product_id')
      .eq('user_id', userId);

    if (error) throw error;

    // 2. Map through DB items and attach the product info from our JSON
    const mergedCart = dbCartItems.map(item => {
      const productInfo = seedData.products.find(p => p.id === item.product_id);
      return {
        ...item,
        products: productInfo // This mimics the structure your UI expects
      };
    });

    setCartItems(mergedCart);
  } catch (error) {
    console.error("Error fetching cart:", error);
  } finally {
    setLoading(false);
  }
};
  const updateQuantity = async (cartId, newQuantity) => {
    if (newQuantity < 1) return; // Prevent 0 or negative
    
    // Optimistic UI update
    setCartItems(prev => prev.map(item => 
      item.id === cartId ? { ...item, quantity: newQuantity } : item
    ));

    await supabase
      .from('cart_items')
      .update({ quantity: newQuantity })
      .eq('id', cartId);
  };

  const removeItem = async (cartId) => {
    setCartItems(prev => prev.filter(item => item.id !== cartId));
    await supabase.from('cart_items').delete().eq('id', cartId);
  };

  // --- Calculations ---
  const subtotal = cartItems.reduce((sum, item) => {
    return sum + (Number(item.products.price) * item.quantity);
  }, 0);

  // Event Offer: 10% off if subtotal is over ₹2000
  const isEventActive = true; 
  const eventDiscount = (isEventActive && subtotal > 2000) ? (subtotal * 0.10) : 0;
  
  // Free shipping over ₹3000
  const finalShipping = subtotal > 3000 ? 0 : shippingFee;
  
  const total = subtotal - eventDiscount + (subtotal > 0 ? finalShipping : 0) + (isDonating ? donationAmount : 0);

  if (loading) {
    return <div className="loading-state">Loading your cart...</div>;
  }

  return (
    <div className="cart-page-wrapper">
      {/* Navbar */}
      <header className="home-nav">
        <div className="nav-brand" onClick={() => navigate('/home')}>
          <span className="material-symbols-outlined brand-icon">view_in_ar</span>
          <h2 className="logo">3D Haven</h2>
        </div>
      </header>

      <main className="cart-container">
        <h1 className="cart-title">Your Collection</h1>

        {cartItems.length === 0 ? (
          <div className="empty-cart">
            <span className="material-symbols-outlined empty-icon">production_quantity_limits</span>
            <h2>Your cart is currently empty.</h2>
            <p>Looks like you haven't added any prints to your collection yet.</p>
            <button className="primary-btn" onClick={() => navigate('/home')}>Explore Catalog</button>
          </div>
        ) : (
          <div className="cart-grid">
            
            {/* Left Column: Items */}
            <div className="cart-items-section">
              {cartItems.map((item) => (
                <div className="cart-item-card" key={item.id}>
                  <img src={item.products.image_url} alt={item.products.name} className="cart-item-img" />
                  
                  <div className="cart-item-details">
                    <h3>{item.products.name}</h3>
                    <p className="item-price">₹{item.products.price}</p>
                    
                    <div className="cart-item-actions">
                      <div className="quantity-controls">
                        <button onClick={() => updateQuantity(item.id, item.quantity - 1)}>
                          <span className="material-symbols-outlined">remove</span>
                        </button>
                        <span>{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, item.quantity + 1)}>
                          <span className="material-symbols-outlined">add</span>
                        </button>
                      </div>
                      
                      <button className="remove-btn" onClick={() => removeItem(item.id)}>
                        <span className="material-symbols-outlined">delete</span> Remove
                      </button>
                    </div>
                  </div>
                  
                  <div className="item-total">
                    ₹{Number(item.products.price) * item.quantity}
                  </div>
                </div>
              ))}

              {/* Donation Section */}
              <div className="donation-card">
                <div className="donation-header">
                  <span className="material-symbols-outlined donation-icon">volunteer_activism</span>
                  <div>
                    <h3>The Maker's Fund</h3>
                    <p>Help underfunded student developers and hardware creators get access to 3D printed IoT enclosures and prototyping materials.</p>
                  </div>
                </div>
                <label className="donation-toggle">
                  <input 
                    type="checkbox" 
                    checked={isDonating} 
                    onChange={() => setIsDonating(!isDonating)} 
                  />
                  <span className="toggle-label">Add ₹{donationAmount} to support a creator</span>
                </label>
              </div>
            </div>

            {/* Right Column: Summary */}
            <div className="cart-summary-section">
              <div className="summary-card">
                <h2>Order Summary</h2>
                
                <div className="summary-row">
                  <span>Subtotal ({cartItems.length} items)</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>
                
                {eventDiscount > 0 && (
                  <div className="summary-row discount">
                    <span>Maker's Event (10% Off)</span>
                    <span>-₹{eventDiscount.toFixed(2)}</span>
                  </div>
                )}
                
                <div className="summary-row">
                  <span>Shipping Fee</span>
                  <span>
                    {finalShipping === 0 ? <span className="free-shipping">Free</span> : `₹${shippingFee.toFixed(2)}`}
                  </span>
                </div>

                {isDonating && (
                  <div className="summary-row donation-row">
                    <span>Maker's Fund Donation</span>
                    <span>₹{donationAmount.toFixed(2)}</span>
                  </div>
                )}
                
                <div className="summary-divider"></div>
                
                <div className="summary-row total-row">
                  <span>Total</span>
                  <span>₹{total.toFixed(2)}</span>
                </div>

                <button className="primary-btn checkout-btn">
                  Proceed to Checkout <span className="material-symbols-outlined">arrow_forward</span>
                </button>
                
                <div className="secure-checkout">
                  <span className="material-symbols-outlined">lock</span> Secure 256-bit SSL checkout
                </div>
              </div>
            </div>

          </div>
        )}
      </main>
    </div>
  );
};

export default Cart;