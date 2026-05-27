import { useState, useRef, useEffect } from "react";
import Header from "./components/Header";
import Hero from "./components/Hero";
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
  const [adminOpen, setAdminOpen] = useState(false);
  const [searchSidebarOpen, setSearchSidebarOpen] = useState(false);
  const [userSidebarOpen, setUserSidebarOpen] = useState(false);
  const [cartSidebarOpen, setCartSidebarOpen] = useState(false);
  const [searchCriteria, setSearchCriteria] = useState(null);
  const [selectedProductId, setSelectedProductId] = useState(null);

  const searchSidebarRef = useRef(null);
  const userSidebarRef = useRef(null);
  const cartSidebarRef = useRef(null);

  const handleSearch = (criterios) => {
    setSearchCriteria(criterios);
    setSelectedProductId(null);
    setAdminOpen(false);
  };

  const handleOpenAdminPanel = () => {
    if (userSidebarRef.current && typeof userSidebarRef.current.closeWithAnimation === "function") {
      userSidebarRef.current.closeWithAnimation();
    } else {
      setUserSidebarOpen(false);
    }
    setAdminOpen(true);
  };

  const handleGoHome = () => {
    setAdminOpen(false);
    setSearchCriteria(null);
    setSelectedProductId(null);
  };

  const handleToggleUser = () => {
    setUserSidebarOpen(true);
  };

  const handleToggleCart = () => {
    setCartSidebarOpen(true);
  };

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
        onToggleUser={handleToggleUser}
        onToggleSearch={() => setSearchSidebarOpen(true)}
        onToggleCart={handleToggleCart}
        onGoHome={handleGoHome}
      />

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