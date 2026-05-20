import React, { useState, useImperativeHandle, forwardRef } from "react";

const Sidebar = forwardRef(function Sidebar({ open, onClose, onSelect }, ref) {
  const [closing, setClosing] = useState(false);

  const categories = [
    { id: "all", label: "Todas" },
    { id: "pantalones", label: "Pantalones" },
    { id: "camisas", label: "Camisas" },
    { id: "camisetas", label: "Camisetas" },
    { id: "chaquetas", label: "Chaquetas" },
    { id: "sacos", label: "Sacos" },
  ];

  // expose a method to close with animation
  useImperativeHandle(ref, () => ({
    closeWithAnimation() {
      // trigger CSS closing class, then call onClose after transition
      setClosing(true);
      setTimeout(() => {
        setClosing(false);
        onClose && onClose();
      }, 300);
    },
  }));

  function handleCloseClick() {
    // when user clicks the X, run an animated close locally
    setClosing(true);
    setTimeout(() => {
      setClosing(false);
      onClose && onClose();
    }, 300);
  }

  return (
    <nav className={`sidebar ${open ? "open" : ""} ${closing ? "closing" : ""}`} aria-hidden={!open}>
      <div className="sidebar-inner">
        <h3>Categorías</h3>
        <ul className="categories">
          {categories.map((c) => (
            <li key={c.id}>
              <button className="cat-btn" onClick={() => onSelect(c.id)}>{c.label}</button>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
});

export default Sidebar;
