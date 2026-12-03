import { useState } from "react";
import { ArrowDown, ArrowRight, Heart, Menu, Moon, Search, ShoppingBag, SlidersHorizontal } from "lucide-react";
import "./_group.css";
import "./PaletteRich.css";

const colors = [
  { name: "Midnight Navy", key: "navy", value: "#14243D" },
  { name: "Baby Blue", key: "blue", value: "#BFDDF2" },
  { name: "Deep Burgundy", key: "burgundy", value: "#702638" },
];

const products = [
  { id: "p1", name: "The Sculpt Legging", price: "$48.00", flag: "BESTSELLER", initial: "navy", images: ["sculpt-legging-navy", "sculpt-legging-blue", "sculpt-legging-burgundy"] },
  { id: "p2", name: "The Sculpt Bra", price: "$32.00", flag: "BESTSELLER", initial: "blue", images: ["sculpt-bra-navy", "sculpt-bra-blue", "sculpt-bra-burgundy"] },
  { id: "p3", name: "The Contour Jacket", price: "$65.00", flag: "NEW", initial: "burgundy", images: ["contour-jacket-navy", "contour-jacket-blue", "contour-jacket-burgundy"] },
  { id: "p4", name: "The Second Skin Tee", price: "$35.00", flag: "", initial: "navy", images: ["second-skin-tee-navy", "second-skin-tee-blue", "second-skin-tee-burgundy"] },
  { id: "p5", name: "The Sculpt Flare", price: "$55.00", flag: "NEW", initial: "blue", images: ["sculpt-flare-navy", "sculpt-flare-blue", "sculpt-flare-burgundy"] },
  { id: "p6", name: "The Form Jumpsuit", price: "$75.00", flag: "NEW", initial: "burgundy", images: ["form-jumpsuit-navy", "form-jumpsuit-blue", "form-jumpsuit-burgundy"] },
];

export function PaletteRich() {
  const [selected, setSelected] = useState<Record<string, string>>(
    Object.fromEntries(products.map((product) => [product.id, product.initial])),
  );

  return (
    <div className="align-preview align-current align-palette-rich">
      <div className="announcement">
        Complimentary shipping on orders over $120 <span>·</span> Designed to move, wherever you are
      </div>
      <header className="site-header">
        <button className="icon-button mobile-menu" aria-label="Open menu"><Menu size={18} /></button>
        <a className="wordmark" href="#">ALIGN</a>
        <nav className="main-nav" aria-label="Main navigation">
          <a href="#">Women</a><a href="#">Men</a><a href="#">Unisex</a><a href="#">New arrivals</a><a href="#">Bestsellers</a><a href="#">Our story</a>
        </nav>
        <div className="header-actions">
          <button className="icon-button" aria-label="Search"><Search size={18} /></button>
          <button className="icon-button" aria-label="Wishlist"><Heart size={18} /></button>
          <button className="icon-button" aria-label="Shopping bag"><ShoppingBag size={18} /></button>
          <button className="language-button" aria-label="Switch language">AR</button>
          <button className="icon-button" aria-label="Toggle dark mode"><Moon size={17} /></button>
        </div>
      </header>

      <main className="page-wrap collection-page">
        <div className="collection-intro">
          <p className="eyebrow">THE ALIGN COLLECTION / 2025</p>
          <h1>Women</h1>
          <p>Pieces designed to make movement feel like your own.</p>
        </div>
        <div className="collection-toolbar">
          <span>6 pieces</span>
          <div className="toolbar-controls">
            <label className="search-inline"><Search size={16} /><input aria-label="Search this collection" placeholder="Search this collection" /></label>
            <button className="filter-toggle"><SlidersHorizontal size={16} /> Filters</button>
            <label className="sort-select">Sort by <select aria-label="Sort by"><option>Featured</option></select><ArrowDown size={12} /></label>
          </div>
        </div>
        <div className="collection-layout">
          <div className="product-grid">
            {products.map((product) => {
              const colorIndex = Math.max(0, colors.findIndex((color) => color.key === selected[product.id]));
              return (
                <article className="product-card" key={product.id}>
                  <div className="product-image-wrap">
                    <a className="product-image-link" href="#">
                      <img src={`/__mockup/images/products-covered/${product.images[colorIndex]}.jpg`} alt={`${product.name} in ${colors[colorIndex].name}`} />
                    </a>
                    {product.flag && <span className="product-flag">{product.flag}</span>}
                    <button className="heart-button" aria-label={`Add ${product.name} to wishlist`}><Heart size={18} /></button>
                    <button className="quick-button">Quick add <ArrowRight size={15} /></button>
                  </div>
                  <div className="product-meta"><a className="product-name" href="#">{product.name}</a><span>{product.price}</span></div>
                  <div className="product-swatches" aria-label={`${product.name} colors`}>
                    {colors.map((color) => (
                      <button
                        key={color.key}
                        className={selected[product.id] === color.key ? "selected" : ""}
                        title={color.name}
                        aria-label={`${product.name} in ${color.name}`}
                        aria-pressed={selected[product.id] === color.key}
                        style={{ backgroundColor: color.value }}
                        onClick={() => setSelected((previous) => ({ ...previous, [product.id]: color.key }))}
                      />
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </main>

      <footer className="footer">
        <div className="footer-top">
          <div><a className="wordmark footer-logo" href="#">ALIGN</a><p>Designed to flatter. Made to move.</p></div>
          <div className="footer-links"><strong>Explore</strong><a href="#">Women</a><a href="#">Men</a><a href="#">Unisex</a></div>
          <div className="footer-links"><strong>The details</strong><a href="#">About ALIGN</a><a href="#">Contact us</a><a href="#">Shipping &amp; returns</a></div>
          <div className="footer-links"><strong>A little ALIGN in your inbox.</strong><a href="#">New drops, considered edits and notes from the studio.</a></div>
        </div>
        <div className="footer-bottom"><span>© 2025 ALIGN Studio</span><span>Made for the way you move.</span><span>EN / AR</span></div>
      </footer>
    </div>
  );
}
