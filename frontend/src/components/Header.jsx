import React from "react";

export default function Header({ onToggleSidebar, onToggleUser, onToggleSearch, onToggleCart, onGoHome }) {
  return (
    <header className="topbar sticky-header">
      <div className="topbar-left">
        <button className="icon-btn hamburger" aria-label="menu" onClick={onToggleSidebar}>
          <svg width="20" height="14" viewBox="0 0 20 14" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="20" height="2" rx="1" fill="currentColor"/><rect y="6" width="20" height="2" rx="1" fill="currentColor"/><rect y="12" width="20" height="2" rx="1" fill="currentColor"/></svg>
        </button>
        <button className="brand" onClick={onGoHome}>
          <span className="brand-name">Stilato</span>
          <svg className="brand-flower" width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
            <path d="M12 2c1 0 2 1 2 2s-1 2-2 2-2-1-2-2 1-2 2-2zM4 8c1 0 2 1 2 2s-1 2-2 2-2-1-2-2 1-2 2-2zM20 8c1 0 2 1 2 2s-1 2-2 2-2-1-2-2 1-2 2-2zM6 18c1 0 2 1 2 2s-1 2-2 2-2-1-2-2 1-2 2-2zM18 18c1 0 2 1 2 2s-1 2-2 2-2-1-2-2 1-2 2-2z" fill="currentColor"/>
          </svg>
        </button>
      </div>

      <div className="topbar-right">
        <button className="icon-btn" aria-label="buscar" onClick={onToggleSearch}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M11 4a7 7 0 100 14 7 7 0 000-14z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/><path d="M21 21l-4.35-4.35" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </button>
        <button className="icon-btn" aria-label="usuario" onClick={onToggleUser} title="Usuario">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 12a4 4 0 100-8 4 4 0 000 8z" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </button>
        <button className="icon-btn" aria-label="carrito" onClick={onToggleCart}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 6h15l-1.5 9h-12L6 6z" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/><circle cx="10" cy="20" r="1" fill="currentColor"/><circle cx="18" cy="20" r="1" fill="currentColor"/></svg>
        </button>
      </div>
    </header>
  );
}
