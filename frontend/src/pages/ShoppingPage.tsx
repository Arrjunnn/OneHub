import { useState } from "react";
import { Search, ShoppingCart, Smartphone, Shirt, Home, Sparkles } from "lucide-react";
import "./ServicePages.css";

const products = [
  ["Samsung Galaxy S25", "Mobiles & accessories", "₹74,999", Smartphone],
  ["Noise smartwatch", "Electronics", "₹2,499", Sparkles],
  ["Everyday cotton shirts", "Fashion", "₹799", Shirt],
  ["Air fryer 4.2L", "Home & kitchen", "₹4,299", Home],
  ["Wireless earbuds", "Electronics", "₹1,699", Smartphone],
  ["Travel backpack", "Luggage", "₹1,299", ShoppingCart],
 ] as const;

export default function ShoppingPage() {
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const visible = products.filter(([name, category]) => `${name} ${category}`.toLowerCase().includes(query.toLowerCase()));
  return <main className="service-page"><section className="service-hero service-hero--travel"><div><span className="eyebrow">OneHub Shopping</span><h1>Everything you need, delivered.</h1><p>Browse electronics, fashion, home, beauty, groceries and everyday essentials from trusted sellers.</p></div><ShoppingCart size={46} /></section><div className="service-toolbar"><label className="search-field"><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search products, brands or categories" /></label></div><section className="section-heading"><div><span className="eyebrow">Curated marketplace</span><h2>Popular right now</h2></div><span>{visible.length} products</span></section><div className="catalog-grid">{visible.map(([name, category, price, Icon]) => <article className="catalog-card" key={name}><div className="stay-art"><Icon size={36} /></div><div className="catalog-card__body"><h3>{name}</h3><p>{category}</p><strong>{price}</strong><small>Free delivery available • 7-day returns</small><button className="primary-button" onClick={() => setMessage(`${name} added to cart.`)}><ShoppingCart size={16} /> Add to cart</button></div></article>)}</div>{message && <div className="toast" role="status">{message}</div>}</main>;
}