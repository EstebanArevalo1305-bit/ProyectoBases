import React from "react";

export default function Hero({ title = "Stilato" }) {
  return (
    <section className="hero full-bleed modern-hero" role="banner">
      <h1>{title}</h1>
    </section>
  );
}
