import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../supabaseClient';
import './home.css';
import seedData from '../../database_seed.json';

const Homepage = () => {
  const navigate = useNavigate();
  
  const [carouselImages, setCarouselImages] = useState([]);
  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  
  const [user, setUser] = useState(null);
  const [cartCount, setCartCount] = useState(0);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [loading, setLoading] = useState(true);

  // --- NEW: Theme & Drawer State ---
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

  // --- NEW: Theme Effect ---
  useEffect(() => {
    // This applies the [data-theme="light"] attribute to the root HTML tag
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'dark' ? 'light' : 'dark');
    // Optional: close drawer after switching
    // setIsDrawerOpen(false); 
  };

  

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (currentUser) fetchCartCount(currentUser.id);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (currentUser) fetchCartCount(currentUser.id);
      else setCartCount(0);
    });

    fetchPageData();

    return () => subscription.unsubscribe();
  }, []);

  // const fetchPageData = async () => {
  //   try {
  //     setLoading(true);
  //     const [
  //       { data: carouselData },
  //       { data: categoryData },
  //       { data: featuredData },
  //       { data: bestSellerData }
  //     ] = await Promise.all([
  //       supabase.from('carousel_images').select('image_url').order('display_order', { ascending: true }),
  //       supabase.from('categories').select('*'),
  //       supabase.from('products').select('*').eq('is_featured', true),
  //       supabase.from('products').select('*').eq('is_best_seller', true)
  //     ]);

  //     if (carouselData) setCarouselImages(carouselData.map(c => c.image_url));
  //     if (categoryData) setCategories(categoryData);
  //     if (featuredData) setFeaturedProducts(featuredData);
  //     if (bestSellerData) setBestSellers(bestSellerData);
  //   } catch (error) {
  //     console.error("Error fetching data:", error);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const fetchPageData = async () => {
  try {
    setLoading(true);
    
    // Simulate a slight delay so your skeletons still show up
    await new Promise(resolve => setTimeout(resolve, 500));

    // Pull directly from the JSON
    setCarouselImages(seedData.carousel_images.map(c => c.image_url));
    setCategories(seedData.categories);
    setFeaturedProducts(seedData.products.filter(p => p.is_featured));
    setBestSellers(seedData.products.filter(p => p.is_best_seller));

  } catch (error) {
    console.error("Error loading local data:", error);
  } finally {
    setLoading(false);
  }
};

  const fetchCartCount = async (userId) => {
    const { data } = await supabase.from('cart_items').select('quantity').eq('user_id', userId);
    if (data) {
      setCartCount(data.reduce((sum, item) => sum + item.quantity, 0));
    }
  };

  const handleAddToCart = async (e, productId) => {
    e.stopPropagation(); 
    if (!user) return navigate('/login');

    try {
      const { data: existingItem } = await supabase
        .from('cart_items')
        .select('id, quantity')
        .eq('user_id', user.id)
        .eq('product_id', productId)
        .single();

      if (existingItem) {
        await supabase.from('cart_items').update({ quantity: existingItem.quantity + 1 }).eq('id', existingItem.id);
      } else {
        await supabase.from('cart_items').insert([{ user_id: user.id, product_id: productId, quantity: 1 }]);
      }
      fetchCartCount(user.id);
    } catch (error) {
      console.error("Error adding to cart:", error);
    }
  };
  
  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const nextSlide = () => {
    if (carouselImages.length === 0) return;
    setCurrentSlide((prev) => (prev === carouselImages.length - 1 ? 0 : prev + 1));
  };

  const prevSlide = () => {
    if (carouselImages.length === 0) return;
    setCurrentSlide((prev) => (prev === 0 ? carouselImages.length - 1 : prev - 1));
  };

  if (loading) {
    return (
      <div className="home-container">
        <header className="home-nav">
          <div className="nav-brand">
            <span className="material-symbols-outlined brand-icon">view_in_ar</span>
            <h2 className="logo">3D Haven</h2>
          </div>
        </header>
        <div className="skeleton-box skel-hero"></div>
        <section className="products-section">
          <div className="skeleton-box skel-title" style={{ background: 'var(--bg-card)' }}></div>
          <div className="products-grid">
            {[1, 2, 3, 4].map((i) => <div key={i} className="skeleton-box skel-card"></div>)}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="home-container">

      {/* --- NEW: SIDE DRAWER & OVERLAY --- */}
      <div className={`drawer-overlay ${isDrawerOpen ? 'open' : ''}`} onClick={() => setIsDrawerOpen(false)}></div>
      <div className={`side-drawer ${isDrawerOpen ? 'open' : ''}`}>
        <div className="drawer-header">
          <h2>Main Menu</h2>
          <button className="icon-btn" onClick={() => setIsDrawerOpen(false)}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        <div className="drawer-content">
          {/* THEME TOGGLE BUTTON */}
          <div className="drawer-item" onClick={toggleTheme}>
            <span className="material-symbols-outlined">
              {theme === 'dark' ? 'light_mode' : 'dark_mode'}
            </span>
            <span>{theme === 'dark' ? 'Enable Light Theme' : 'Enable Dark Theme'}</span>
          </div>

          <div className="drawer-item" onClick={() => { setIsDrawerOpen(false); navigate('/cart'); }}>
            <span className="material-symbols-outlined">shopping_cart</span>
            <span>My Cart</span>
          </div>

          <div className="drawer-item">
            <span className="material-symbols-outlined">inventory_2</span>
            <span>My Orders</span>
          </div>
          
          <div className="drawer-item">
            <span className="material-symbols-outlined">support_agent</span>
            <span>Customer Support</span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <header className="home-nav">
        <div className="nav-brand">
          {/* --- NEW: HAMBURGER MENU ICON --- */}
          <span 
            className="material-symbols-outlined menu-icon" 
            onClick={() => setIsDrawerOpen(true)}
          >
            menu
          </span>
          <span className="material-symbols-outlined brand-icon">view_in_ar</span>
          <h2 className="logo">3D Haven</h2>
        </div>
        <nav className="nav-links">
          <a href="/catalog">Catalog</a>
          <a href="#categories">Categories</a>
          <a href="#best">Best Sellers</a>
        </nav>
        <div className="nav-actions">
          <button className="icon-btn search-btn">
            <span className="material-symbols-outlined">search</span>
          </button>
          <button className="icon-btn cart-btn" onClick={() => navigate('/cart')} style={{ position: 'relative' }}>
            <span className="material-symbols-outlined">shopping_cart</span>
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </button>
          
          {user ? (
            <button className="outline-btn" onClick={handleLogout}>Log Out</button>
          ) : (
            <>
              <button className="outline-btn" onClick={() => navigate('/login')}>Log In</button>
              <button className="primary-btn" onClick={() => navigate('/signup')} style={{ padding: '0 18px', fontSize: '1rem', marginBottom: '0' }}>
                Sign Up
              </button>
            </>
          )}
        </div>
      </header>

      {/* Hero Carousel */}
      {carouselImages.length > 0 ? (
        <section className="hero-section">
          <button className="carousel-control prev" onClick={prevSlide}>
            <span className="material-symbols-outlined">arrow_back_ios_new</span>
          </button>
            <div className="hero-content">
              <span className="hero-badge">New Masterpieces</span>
              <h1>Bring Your <span className="highlight">Imagination</span> to Life</h1>
              <p>Professional-grade 3D printed models delivered with stunning detail.</p>
              <div className="hero-actions">
                <button className="primary-btn">Shop Collection</button>
              </div>
            </div>
          <img src={carouselImages[currentSlide]} alt="Hero Slide" className="hero-bg-image" />
          <button className="carousel-control next" onClick={nextSlide}>
            <span className="material-symbols-outlined">arrow_forward_ios</span>
          </button>
        </section>
      ) : (
        <section className="hero-section fallback-hero">
          <div className="hero-content">
            <h1>Welcome to <span className="highlight">3D Haven</span></h1>
            <p>Your global source for professional-grade 3D prints.</p>
          </div>
        </section>
      )}

      {/* Categories */}
      <section id="categories" className="categories-section">
        <div className="section-header">
          <h2>Shop By Category</h2>
          <p>Explore our curated collections by print type</p>
        </div>
        <div className="category-grid">
          {categories.map((category) => (
            <div className="category-card" key={`cat-${category.id}`}>
              <img src={category.image_url} alt={category.name}/>
              <div className="category-info">
                <h3>{category.name}</h3>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section id="products" className="products-section">
        <div className="section-header">
          <h2>Featured Prints</h2>
          <p>Fresh off the print bed this week</p>
        </div>
        <div className="products-grid">
          {featuredProducts.map((product) => (
            <div className="product-card" key={`featured-${product.id}`} onClick={() => navigate(`/details/${product.id}`)}>
              <div className="product-image-wrapper">
                <span className="product-badge">FEATURED</span>
                <img src={product.image_url} alt={product.name} />
              </div>
              <div className="product-details">
                <h3>{product.name}</h3>
                <div className="product-bottom">
                  <span className="price">₹{product.price}</span>
                  <button className="add-cart-btn" onClick={(e) => handleAddToCart(e, product.id)}>
                    <span className="material-symbols-outlined">add_shopping_cart</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Best Sellers */}
      <section id="best" className="products-section alt-bg">
        <div className="section-header">
          <h2>Best Sellers</h2>
          <p>Community favorites and top-rated prints</p>
        </div>
        <div className="products-grid">
          {bestSellers.map((product) => (
            <div className="product-card" key={`best-${product.id}`} onClick={() => navigate(`/details/${product.id}`)}>
              <div className="product-image-wrapper">
                <img src={product.image_url} alt={product.name} />
              </div>
              <div className="product-details">
                <h3>{product.name}</h3>
                <div className="product-bottom">
                  <span className="price">₹{product.price}</span>
                  <button className="add-cart-btn" onClick={(e) => handleAddToCart(e, product.id)}>
                    <span className="material-symbols-outlined">add_shopping_cart</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="home-footer">
        <div className="footer-content">
          <div className="footer-brand">
            <div className="nav-brand" style={{ marginBottom: '1rem', cursor: 'default' }}>
              <span className="material-symbols-outlined brand-icon">view_in_ar</span>
              <h2 className="logo">3D Haven</h2>
            </div>
            <p>Precision engineering meets artistic creativity.</p>
          </div>
          <div className="footer-links">
            <h4>Customer Care</h4>
            <a href="#">Shipping & Delivery</a>
            <a href="#">Returns & Exchanges</a>
            <a href="#">FAQs</a>
          </div>
          <div className="footer-contact">
            <h4>Contact Us</h4>
            <p>support@3dhaven.com</p>
            <p>+1 (555) 3D-PRINT</p>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2026 3D Haven Store. Built for creators.</p>
        </div>
      </footer>
    </div>
  );
};

export default Homepage;