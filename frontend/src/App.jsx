import { useState, useRef, useEffect } from "react";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Sidebar from "./components/Sidebar";
import SearchSidebar from "./components/SearchSidebar";
import UserSidebar from "./components/UserSidebar";
import CartSidebar from "./components/CartSidebar";
import SearchResultsPage from "./components/SearchResultsPage";
import RecommendedProducts from "./components/RecommendedProducts";
import ProductDetail from "./components/ProductDetail";
import AdminPanel from "./components/AdminPanel";
import "./App.css";
import "./CartStyles.css";

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [adminOpen, setAdminOpen] = useState(false);
  const [searchSidebarOpen, setSearchSidebarOpen] = useState(false);
  const [userSidebarOpen, setUserSidebarOpen] = useState(false);
  const [cartSidebarOpen, setCartSidebarOpen] = useState(false);
  const [searchCriteria, setSearchCriteria] = useState(null);
  const [selectedProductId, setSelectedProductId] = useState(null);

  const sidebarRef = useRef(null);
  const searchSidebarRef = useRef(null);
  const userSidebarRef = useRef(null);
  const cartSidebarRef = useRef(null);

  function toggleSidebar() {
    if (sidebarOpen) {
      // request sidebar component to run animated close
      if (sidebarRef.current && typeof sidebarRef.current.closeWithAnimation === "function") {
        sidebarRef.current.closeWithAnimation();
      } else {
        setSidebarOpen(false);
      }
    } else {
      setSidebarOpen(true);
    }
  }

  function selectCategory(id) {
    setSelectedCategory(id);
    // Clear product view and navigate to category search
    setSelectedProductId(null);
    setAdminOpen(false);
    
    // Trigger search with selected category
    if (id === "all") {
      // Show all products
      setSearchCriteria({ 
        nombre: "",
        categorias: [],
        colores: [],
        precioMax: 1000000,
        sortBy: ""
      });
    } else {
      // Capitalize first letter to match database format
      const categoryName = id.charAt(0).toUpperCase() + id.slice(1);
      setSearchCriteria({ 
        nombre: "",
        categorias: [categoryName],
        colores: [],
        precioMax: 1000000,
        sortBy: ""
      });
    }
    
    // close with animation when selecting
    if (sidebarRef.current && typeof sidebarRef.current.closeWithAnimation === "function") {
      sidebarRef.current.closeWithAnimation();
    } else {
      setSidebarOpen(false);
    }
  }

  const handleSearch = (criterios) => {
    setSearchCriteria(criterios);
    setSelectedProductId(null); // Clear product view when searching
    setAdminOpen(false);
  };

  const handleOpenAdminPanel = () => {
    // Close user sidebar with animation
    if (userSidebarRef.current && typeof userSidebarRef.current.closeWithAnimation === "function") {
      userSidebarRef.current.closeWithAnimation();
    } else {
      setUserSidebarOpen(false);
    }
    // Open admin panel page
    setAdminOpen(true);
  };

  const handleGoHome = () => {
    setAdminOpen(false);
    setSearchCriteria(null);
    setSelectedProductId(null);
  };

  const handleToggleUser = () => {
    // Siempre abrir UserSidebar
    setUserSidebarOpen(true);
  };

  const handleToggleCart = () => {
    setCartSidebarOpen(true);
  };

  // Escuchar evento personalizado para cambiar de producto
  useEffect(() => {
    const handleSelectProduct = (e) => {
      setSelectedProductId(e.detail.productId);
    };
    
    window.addEventListener('selectProduct', handleSelectProduct);
    
    return () => {
      window.removeEventListener('selectProduct', handleSelectProduct);
    };
  }, []);

  return (
    <div className="app-root">
      <Header 
        onToggleSidebar={toggleSidebar} 
        onToggleUser={handleToggleUser} 
        onToggleSearch={() => setSearchSidebarOpen(true)}
        onToggleCart={handleToggleCart}
        onGoHome={handleGoHome}
      />

      {/* overlay sits below topbar and below sidebar z-index-wise; clicking it closes sidebar */}
      {sidebarOpen && (
        <div
          className="overlay"
          onClick={() => {
            if (sidebarRef.current && typeof sidebarRef.current.closeWithAnimation === "function") {
              sidebarRef.current.closeWithAnimation();
            } else {
              setSidebarOpen(false);
            }
          }}
        />
      )}

      <Sidebar ref={sidebarRef} open={sidebarOpen} onClose={() => setSidebarOpen(false)} onSelect={selectCategory} />

      <SearchSidebar 
        ref={searchSidebarRef}
        open={searchSidebarOpen} 
        onClose={() => setSearchSidebarOpen(false)} 
        onSearch={handleSearch}
      />

      <UserSidebar
        ref={userSidebarRef}
        open={userSidebarOpen}
        onClose={() => setUserSidebarOpen(false)}
        onOpenAdminPanel={handleOpenAdminPanel}
      />

      <CartSidebar
        ref={cartSidebarRef}
        open={cartSidebarOpen}
        onClose={() => setCartSidebarOpen(false)}
      />

      {adminOpen ? (
        <AdminPanel onClose={() => setAdminOpen(false)} />
      ) : selectedProductId ? (
        <ProductDetail
          productId={selectedProductId}
          onClose={() => setSelectedProductId(null)}
        />
      ) : searchCriteria ? (
        <SearchResultsPage 
          criterios={searchCriteria}
          onProductClick={(id) => setSelectedProductId(id)}
          onClose={() => setSearchCriteria(null)}
        />
      ) : (
        <>
          <Hero title="Stilato" />
          <RecommendedProducts onProductClick={(id) => setSelectedProductId(id)} />
        </>
      )}
    </div>
  );
}
