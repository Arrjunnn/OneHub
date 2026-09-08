import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  Bot,
  CalendarDays,
  CarFront,
  ChevronRight,
  Clock3,
  HeartPulse,
  MapPin,
  Menu,
  Search,
  ShoppingBag,
  Sparkles,
  Utensils,
  X,
} from 'lucide-react'
import './App.css'

type Service = {
  id: string
  title: string
  description: string
  icon: typeof ShoppingBag
  color: string
  tags: string[]
}

const services: Service[] = [
  { id: 'food', title: 'Food & dining', description: 'Meals, restaurants and groceries delivered to you.', icon: Utensils, color: 'coral', tags: ['food', 'restaurant', 'grocery'] },
  { id: 'shopping', title: 'Shopping', description: 'Clothing, gadgets, cycles and daily essentials.', icon: ShoppingBag, color: 'violet', tags: ['shopping', 'clothing', 'electronics', 'grooming'] },
  { id: 'travel', title: 'Travel & stays', description: 'Plan trips, hotels, rides and experiences.', icon: MapPin, color: 'blue', tags: ['travel', 'hotel', 'ride', 'trip'] },
  { id: 'health', title: 'Doctor care', description: 'Find trusted doctors and book appointments.', icon: HeartPulse, color: 'green', tags: ['doctor', 'health', 'appointment'] },
  { id: 'bookings', title: 'Bookings', description: 'Events, movies and the places you love.', icon: CalendarDays, color: 'amber', tags: ['event', 'movie', 'booking'] },
  { id: 'mobility', title: 'On the move', description: 'Mechanics and emergency fuel when you need it.', icon: CarFront, color: 'indigo', tags: ['mechanic', 'fuel', 'emergency'] },
]

function App() {
  const [showSplash, setShowSplash] = useState(true)
  const [query, setQuery] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [assistantOpen, setAssistantOpen] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => setShowSplash(false), 3500)
    return () => window.clearTimeout(timer)
  }, [])

  const filteredServices = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return services
    return services.filter((service) =>
      `${service.title} ${service.description} ${service.tags.join(' ')}`
        .toLowerCase()
        .includes(normalized),
    )
  }, [query])

  if (showSplash) {
    return (
      <main className="splash">
        <div className="splash-orbit orbit-one" />
        <div className="splash-orbit orbit-two" />
        <div className="brand-mark">O</div>
        <p className="eyebrow">One destination. Every possibility.</p>
        <h1>one<span>hub</span></h1>
        <div className="loading-line"><span /></div>
      </main>
    )
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="OneHub home"><span>O</span> onehub</a>
        <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
          <a href="#services" onClick={() => setMenuOpen(false)}>Explore</a>
          <a href="#how-it-works" onClick={() => setMenuOpen(false)}>How it works</a>
          <a href="#providers" onClick={() => setMenuOpen(false)}>For providers</a>
        </nav>
        <div className="topbar-actions">
          <button className="icon-button mobile-menu" onClick={() => setMenuOpen((open) => !open)} aria-label="Toggle menu">
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <button className="signin-button">Sign in</button>
          <button className="avatar">JD</button>
        </div>
      </header>

      <main id="top">
        <section className="hero-section">
          <div className="hero-copy">
            <div className="status-pill"><span className="status-dot" /> Your world, simplified</div>
            <h1>Everything you need.<br /><em>One place.</em></h1>
            <p>Discover services, make bookings, get things done and live a little easier with OneHub.</p>
            <div className="search-box">
              <Search size={21} />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="What are you looking for today?" aria-label="Search services" />
              <kbd>⌘ K</kbd>
            </div>
            <div className="hero-meta"><span><MapPin size={15} /> Delivering everywhere you are</span><span><Clock3 size={15} /> Available 24/7</span></div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="art-glow" />
            <div className="art-card card-main"><Sparkles size={20} /><strong>Good morning, Jordan</strong><span>What can we help you with?</span><div className="mini-search"><Search size={14} /> Find anything</div></div>
            <div className="art-card card-float"><div className="float-icon"><HeartPulse size={19} /></div><span>Doctor appointment</span><strong>Tomorrow, 10:30 AM</strong></div>
            <div className="art-card card-float lower"><div className="float-icon violet-icon"><ShoppingBag size={19} /></div><span>Order arriving</span><strong>In 24 minutes</strong></div>
          </div>
        </section>

        <section className="section services-section" id="services">
          <div className="section-heading"><div><p className="eyebrow">Explore OneHub</p><h2>What can we help with?</h2></div><button className="text-button">View all services <ArrowRight size={16} /></button></div>
          <div className="service-grid">
            {filteredServices.map((service) => {
              const Icon = service.icon
              return <button className="service-card" key={service.id}><div className={`service-icon ${service.color}`}><Icon size={23} /></div><div className="service-card-copy"><h3>{service.title}</h3><p>{service.description}</p></div><ChevronRight className="card-arrow" size={19} /></button>
            })}
          </div>
          {filteredServices.length === 0 && <div className="empty-search">No services match “{query}”. Try food, travel, doctor or shopping.</div>}
        </section>

        <section className="assistant-banner" id="how-it-works">
          <div className="assistant-orb"><Bot size={27} /></div><div><p className="eyebrow">Meet your OneHub assistant</p><h2>Ask. Discover. Done.</h2><p>Tell us what you need in your own words and our AI agent will find the best way forward.</p></div><button className="assistant-button" onClick={() => setAssistantOpen(true)}>Try the assistant <ArrowRight size={17} /></button>
        </section>

        <section className="section quick-section" id="providers">
          <div className="section-heading"><div><p className="eyebrow">Built for real life</p><h2>Popular right now</h2></div><span className="live-label"><span className="status-dot" /> Live in your area</span></div>
          <div className="quick-grid"><div className="quick-card sunset"><span>Weekend plans</span><strong>Find something<br />fun to do</strong><button>Explore events <ArrowRight size={14} /></button></div><div className="quick-card mint"><span>For your wellbeing</span><strong>Make time<br />for yourself</strong><button>Book care <ArrowRight size={14} /></button></div><div className="quick-card dark-card"><span>Grow with OneHub</span><strong>Offer your<br />services</strong><button>Become a provider <ArrowRight size={14} /></button></div></div>
        </section>
      </main>
      <footer><span className="brand"><span>O</span> onehub</span><span>Made for everyday life.</span><span>© 2026 OneHub</span></footer>
      <button className="floating-assistant" onClick={() => setAssistantOpen(true)} aria-label="Open AI assistant"><Bot size={23} /><span>Ask OneHub</span></button>
      {assistantOpen && <div className="modal-backdrop" onClick={() => setAssistantOpen(false)}><div className="assistant-modal" onClick={(event) => event.stopPropagation()}><button className="close-modal" onClick={() => setAssistantOpen(false)}><X size={19} /></button><div className="assistant-orb"><Bot size={25} /></div><p className="eyebrow">OneHub AI</p><h2>What can I help you find?</h2><p>Try “find a doctor near me” or “book a movie for tonight”.</p><div className="assistant-input"><input autoFocus placeholder="Tell me what you need..." /><button aria-label="Send"><ArrowRight size={18} /></button></div><div className="suggestions"><button>Find dinner nearby</button><button>Book a doctor</button><button>Plan a weekend trip</button></div></div></div>}
    </div>
  )
}

export default App
