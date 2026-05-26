import React, { useState, useImperativeHandle, forwardRef } from "react";

const Sidebar = forwardRef(function Sidebar({ open, onClose, onSelect }, ref) {
  const [closing, setClosing] = useState(false);

  // Los ids deben coincidir exactamente con nombre_categoria en la BD
  const categories = [
    { id: "all",              label: "Todas" },
    { id: "Camisetas",        label: "Camisetas" },
    { id: "Pantalones",       label: "Pantalones" },
    { id: "Camisas Formales", label: "Camisas" },
    { id: "Trajes",           label: "Trajes" },
  ];

  useImperativeHandle(ref, () => ({
    closeWithAnimation() {
      setClosing(true);
      setTimeout(() => {
        setClosing(false);
        onClose && onClose();
      }, 300);
    },
  }));

  function handleCloseClick() {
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
              <button className="cat-btn" onClick={() => onSelect(c.id)}>
                {c.label}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
});

export default Sidebar;
