import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../supabaseClient';
import '../HomeScreen/home.css'; // Reusing nav and product card styles
import './catalog.css';
import seedData from '../../database_seed.json';
const Catalog = () => {
  const navigate = useNavigate();
  
  // Data States
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // User & Cart States
  const [user, setUser] = useState(null);
  const [cartCount, setCartCount] = useState(0);

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    // Auth & Cart Init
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

    fetchCatalogData();

    return () => subscription.unsubscribe();
  }, []);

//   const fetchCatalogData = async () => {
//     try {
//       setLoading(true);
//       const [ { data: productsData }, { data: categoriesData } ] = await Promise.all([
//         supabase.from('products').select('*'),
//         supabase.from('categories').select('*')
//       ]);

//       if (productsData) setProducts(productsData);
//       if (categoriesData) setCategories(categoriesData);
//     } catch (error) {
//       console.error("Error fetching catalog:", error);
//     } finally {
//       setLoading(false);
//     }
//   };

const fetchCatalogData = async () => {
  try {
    setLoading(true);
    // Simulate delay
    await new Promise(r => setTimeout(r, 400));

    setProducts(seedData.products);
    setCategories(seedData.categories);
  } catch (error) {
    console.error("Error fetching catalog:", error);
  } finally {
    setLoading(false);
  }
};

  const fetchCartCount = async (userId) => {
    const { data } = await supabase.from('cart_items').select('quantity').eq('user_id', userId);
    if (data) setCartCount(data.reduce((sum, item) => sum + item.quantity, 0));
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

// --- FILTERING LOGIC ---
  const filteredProducts = products.filter((product) => {
    // 1. Search Filter
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
    
    // 2. Category Filter (Now enabled!)
    const matchesCategory = selectedCategory === 'All' || product.category_id === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="catalog-page-wrapper">
      {/* Navigation */}
      <header className="home-nav">
        <div className="nav-brand" onClick={() => navigate('/home')}>
          <span className="material-symbols-outlined brand-icon">view_in_ar</span>
          <h2 className="logo">3D Haven</h2>
        </div>
        <nav className="nav-links">
          <a href="/catalog" style={{ color: 'var(--primary)' }}>Catalog</a>
          <a href="/home#categories">Categories</a>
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
            <button className="outline-btn" onClick={() => supabase.auth.signOut()}>Log Out</button>
          ) : (
            <button className="outline-btn" onClick={() => navigate('/login')}>Log In</button>
          )}
        </div>
      </header>

      {/* Page Header */}
      <div className="catalog-header">
        <h1>The Catalog</h1>
        <p>Explore our entire collection of premium 3D printed masterpieces.</p>
      </div>

      <main className="catalog-container">
        
        {/* Sidebar Filters */}
        <aside className="catalog-sidebar">
          <div className="filter-group">
            <h3 className="filter-title">Search</h3>
            <div className="catalog-search">
              <span className="material-symbols-outlined text-muted">search</span>
              <input 
                type="text" 
                placeholder="Find a print..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="filter-group">
            <h3 className="filter-title">Categories</h3>
            <button 
              className={`category-filter-btn ${selectedCategory === 'All' ? 'active' : ''}`}
              onClick={() => setSelectedCategory('All')}
            >
              All Prints
            </button>
            {categories.map((cat) => (
              <button 
                key={cat.id}
                className={`category-filter-btn ${selectedCategory === cat.id ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat.id)}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </aside>

        {/* Product Grid */}
        <div className="catalog-main">
          {loading ? (
            <div className="products-grid">
              {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="skeleton-box skel-card"></div>)}
            </div>
          ) : filteredProducts.length > 0 ? (
            <div className="products-grid">
              {filteredProducts.map((product) => (
                <div className="product-card" key={product.id} onClick={() => navigate(`/details/${product.id}`)}>
                  <div className="product-image-wrapper">
                    {product.is_featured && <span className="product-badge">FEATURED</span>}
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
          ) : (
            <div className="no-results">
              <span className="material-symbols-outlined">inventory_2</span>
              <h2>No prints found</h2>
              <p style={{ color: 'var(--text-muted)' }}>Try adjusting your search or filter criteria.</p>
              <button 
                className="outline-btn" 
                style={{ marginTop: '1.5rem', height: '44px' }}
                onClick={() => setSearchQuery('')}
              >
                Clear Search
              </button>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="home-footer" style={{ marginTop: 'auto' }}>
        <div className="footer-bottom text-center">
          <p>© 2026 3D Haven Store. Built for creators.</p>
        </div>
      </footer>
    </div>
  );
};

export default Catalog; 