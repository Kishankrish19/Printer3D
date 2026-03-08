import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase } from '../../supabaseClient';
import './home.css';
import './details.css';
import seedData from '../../database_seed.json';

const Details = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState('');
  
  const [user, setUser] = useState(null);
  const [cartCount, setCartCount] = useState(0);

  // Review Form States
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (currentUser) fetchCartCount(currentUser.id);
    });

    fetchProductDetails();
  }, [id]);

  const fetchCartCount = async (userId) => {
    const { data } = await supabase.from('cart_items').select('quantity').eq('user_id', userId);
    if (data) setCartCount(data.reduce((sum, item) => sum + item.quantity, 0));
  };

  // const fetchProductDetails = async () => {
  //   try {
  //     setLoading(true);
  //     const { data, error } = await supabase.from('products').select('*').eq('id', id).single();
  //     if (error) throw error;
  //     if (data) {
  //       setProduct(data);
  //       setActiveImage(data.gallery && data.gallery.length > 0 ? data.gallery[0] : data.image_url);
  //     }
  //   } catch (error) {
  //     console.error("Error fetching product:", error);
  //   } finally {
  //     setLoading(false);
  //   }
  // };


  const fetchProductDetails = async () => {
  try {
    setLoading(true);
    await new Promise(r => setTimeout(r, 300));

    // Find the product in our JSON array
    const foundProduct = seedData.products.find(p => p.id === Number(id));

    if (foundProduct) {
      setProduct(foundProduct);
      setActiveImage(foundProduct.gallery?.[0] || foundProduct.image_url);
    }
  } catch (error) {
    console.error("Error finding product:", error);
  } finally {
    setLoading(false);
  }
};

  const handleAddToCart = async () => {
    if (!user) return navigate('/login');
    try {
      const { data: existingItem } = await supabase
        .from('cart_items')
        .select('id, quantity')
        .eq('user_id', user.id)
        .eq('product_id', product.id)
        .single();

      if (existingItem) {
        await supabase.from('cart_items').update({ quantity: existingItem.quantity + 1 }).eq('id', existingItem.id);
      } else {
        await supabase.from('cart_items').insert([{ user_id: user.id, product_id: product.id, quantity: 1 }]);
      }
      fetchCartCount(user.id);
    } catch (error) {
      console.error("Error adding to cart:", error);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    if (!reviewText.trim()) return;

    setIsSubmitting(true);

    try {
      const currentReviews = product.reviews || [];
      const newReview = {
        author: user.email.split('@')[0], // Uses first part of email as username
        rating: reviewRating,
        date: new Date().toLocaleDateString(),
        text: reviewText
      };

      const updatedReviews = [newReview, ...currentReviews];
      const newCount = updatedReviews.length;
      const newTotalRating = updatedReviews.reduce((sum, rev) => sum + rev.rating, 0) / newCount;

      // Update Database
      const { error } = await supabase
        .from('products')
        .update({
          reviews: updatedReviews,
          reviews_count: newCount,
          rating: newTotalRating
        })
        .eq('id', product.id);

      if (error) throw error;

      // Update Local State instantly
      setProduct({
        ...product,
        reviews: updatedReviews,
        reviews_count: newCount,
        rating: newTotalRating
      });
      
      setReviewText('');
      setReviewRating(5);
    } catch (error) {
      console.error("Error submitting review:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="details-page-wrapper">
        <header className="home-nav">
          <div className="nav-brand"><h2 className="logo">3D Haven</h2></div>
        </header>
        <main className="product-details-container">
          <div className="product-grid">
            <div className="skel-gallery">
              <div className="skeleton-box main-image"></div>
            </div>
            <div className="skel-info-block">
              <div className="skeleton-box" style={{ height: '40px', width: '70%' }}></div>
              <div className="skeleton-box" style={{ height: '200px', width: '100%' }}></div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!product) return <div className="loading-state">Product not found.</div>;

  const displayRating = product.rating || 5;
  const fullStars = Math.floor(displayRating);
  const hasHalfStar = displayRating % 1 !== 0;

  return (
    <div className="details-page-wrapper">
      <header className="home-nav">
        <div className="nav-brand" onClick={() => navigate('/home')} style={{ cursor: 'pointer' }}>
          <span className="material-symbols-outlined brand-icon">view_in_ar</span>
          <h2 className="logo">3D Haven</h2>
        </div>
        <div className="nav-actions">
          <button className="icon-btn search-btn"><span className="material-symbols-outlined">search</span></button>
          <button className="icon-btn cart-btn" onClick={() => navigate('/cart')} style={{ position: 'relative' }}>
            <span className="material-symbols-outlined">shopping_cart</span>
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </button>
        </div>
      </header>

      <main className="product-details-container">
        <nav className="breadcrumbs">
          <span onClick={() => navigate('/home')}>Home</span> ❯ 
          <span>Catalog</span> ❯ 
          <span className="active">{product.name}</span>
        </nav>

        <div className="product-grid">
          <div className="product-gallery">
            <div className="main-image">
              <img src={activeImage} alt={product.name} />
            </div>
            <div className="thumbnail-row">
              {product.gallery && product.gallery.length > 0 ? (
                product.gallery.map((imgUrl, index) => (
                  <img 
                    key={index}
                    className={`thumbnail ${activeImage === imgUrl ? 'active' : ''}`} 
                    src={imgUrl} 
                    alt={`View ${index + 1}`} 
                    onClick={() => setActiveImage(imgUrl)}
                  />
                ))
              ) : (
                <img className="thumbnail active" src={product.image_url} alt="Thumbnail" />
              )}
            </div>
          </div>

          <div className="product-info">
            <span className="category-label">Premium Print</span>
            <h1 className="product-title">{product.name}</h1>
            
            <div className="product-rating">
              <span className="stars">
                {'★'.repeat(fullStars)}
                {hasHalfStar ? '½' : ''}
              </span>
              <span className="review-count">({product.reviews_count || 0} reviews)</span>
            </div>
            
            <div className="product-price">₹{product.price}</div>
            
            <p className="product-description">
              {product.description || "High-quality 3D printed model crafted with precision engineering."}
            </p>

            {product.specs ? (
              <div className="product-specs">
                <div className="spec-item">
                  <span className="material-symbols-outlined spec-icon">height</span>
                  <div className="spec-text">
                    <span className="spec-label">Height</span><span className="spec-value">{product.specs.height}</span>
                  </div>
                </div>
                <div className="spec-item">
                  <span className="material-symbols-outlined spec-icon">width</span>
                  <div className="spec-text">
                    <span className="spec-label">Width</span><span className="spec-value">{product.specs.width}</span>
                  </div>
                </div>
              </div>
            ) : null}

            <div className="product-actions-group">
              <button className="primary-btn add-to-cart-large" onClick={handleAddToCart}>
                <span className="material-symbols-outlined">add_shopping_cart</span> Add to Cart
              </button>
              <button className="outline-btn favorite-btn"><span className="material-symbols-outlined">favorite</span></button>
            </div>
          </div>
        </div>

        {/* REVIEWS SECTION */}
        <section className="reviews-section">
          <div className="reviews-header">
            <div>
              <h2>Customer Reviews</h2>
              <div className="overall-rating">
                <span className="stars">
                  {'★'.repeat(fullStars)}
                  {hasHalfStar ? '½' : ''}
                </span>
                <span className="rating-text">{Number(displayRating).toFixed(1)} out of 5</span>
              </div>
            </div>
          </div>

          {/* REVIEW FORM */}
          {user ? (
            <form onSubmit={handleSubmitReview} style={{ marginBottom: '3rem', background: 'var(--bg-card)', padding: '2rem', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
              <h3 style={{ marginBottom: '1rem', color: 'var(--text-main)' }}>Leave a Review</h3>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Rating</label>
                <select 
                  value={reviewRating} 
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  style={{ padding: '10px', borderRadius: '8px', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border-color)', color: 'white', outline: 'none' }}
                >
                  <option value="5">5 Stars - Excellent</option>
                  <option value="4">4 Stars - Very Good</option>
                  <option value="3">3 Stars - Average</option>
                  <option value="2">2 Stars - Poor</option>
                  <option value="1">1 Star - Terrible</option>
                </select>
              </div>
              <textarea 
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="What did you think of this print?"
                required
                style={{ width: '100%', minHeight: '100px', padding: '12px', borderRadius: '8px', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border-color)', color: 'white', outline: 'none', marginBottom: '1rem', resize: 'vertical' }}
              />
              <button type="submit" className="primary-btn" disabled={isSubmitting}>
                {isSubmitting ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          ) : (
            <p style={{ color: 'var(--text-muted)', marginBottom: '3rem' }}>Please <span onClick={() => navigate('/login')} style={{ color: 'var(--primary)', cursor: 'pointer', fontWeight: 'bold' }}>log in</span> to leave a review.</p>
          )}
          
          <div className="reviews-grid">
            {product.reviews && product.reviews.length > 0 ? (
              product.reviews.map((review, index) => (
                <div className="review-card" key={index}>
                  <div className="review-meta">
                    <div>
                      <p className="reviewer-name">{review.author}</p>
                      <span className="stars" style={{ fontSize: '1rem' }}>
                        {'★'.repeat(Math.floor(review.rating || 5))}
                      </span>
                    </div>
                    <span className="review-date">{review.date}</span>
                  </div>
                  <p className="review-text">{review.text}</p>
                </div>
              ))
            ) : (
              <p style={{ color: 'var(--text-muted)' }}>No reviews yet. Be the first to review this product!</p>
            )}
          </div>
        </section>
      </main>
      <footer className="home-footer" style={{ marginTop: '0' }}>
        <div className="footer-bottom text-center">
          <p>© 2026 3D Haven Store. Built for creators.</p>
        </div>
      </footer>
    </div>
  );
};

export default Details;