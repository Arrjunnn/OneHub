import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight, Bot, CalendarDays, CarFront, ChevronRight, Clock3,
  HeartPulse, MapPin, Menu, Moon, Search, ShoppingBag, Sparkles, Sun,
  Utensils, X,
} from 'lucide-react'
import { createBooking, createReview, getCurrentUser, getServices, login, registerAccount, requestPasswordReset, updateCurrentUser } from './api'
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

const demoData: Record<string, string[]> = {
  food: ['Spice Route Kitchen', 'Green Bowl Cafe', 'The Breakfast Club', 'Urban Tadka', 'Momo Street', 'Pasta Pantry', 'Fresh Basket Groceries', 'Sushi House', 'The Curry Leaf', 'Bean & Brew'],
  shopping: ['Everyday Essentials', 'Urban Threads', 'Gadget Grove', 'Cycle Works', 'Glow Grooming', 'Home Studio', 'Phone Planet', 'The Sneaker Room', 'Daily Needs Market', 'Little Things'],
  travel: ['City cab pickup', 'Sunrise Hotel', 'Mountain Escape', 'Coastal Weekend', 'Airport transfer', 'Heritage Walk', 'Lakeside Resort', 'Travel insurance', 'Weekend bus tickets', 'Local guide'],
  health: ['Dr. Aisha Khan · General physician', 'Dr. Rohan Mehta · Dentist', 'Dr. Sara Joseph · Dermatologist', 'Dr. Neel Shah · Cardiologist', 'Dr. Kavya Rao · Pediatrician', 'CarePlus Clinic', 'Wellness Lab', 'Mindful Therapy', 'Vision First', '24/7 Urgent Care'],
  bookings: ['The Grand Cinema', 'City Music Festival', 'The Garden Restaurant', 'Riverside Hotel', 'Comedy Night Live', 'Art House Gallery', 'Weekend Theatre', 'Rooftop Dinner', 'Community Sports Day', 'Escape Room Central'],
  mobility: ['QuickFix Mechanics', 'Emergency fuel delivery', 'AutoCare Garage', 'Roadside battery help', 'Wheel Works', 'Bike Doctor', 'Express Tyres', 'CityTow 24/7', 'EV charge assist', 'MotorCare Service'],
}

function App() {
  const [showSplash, setShowSplash] = useState(true)
  const [locationOpen, setLocationOpen] = useState(true)
  const [location, setLocation] = useState('Set your location')
  const [query, setQuery] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [assistantOpen, setAssistantOpen] = useState(false)
  const [signInOpen, setSignInOpen] = useState(false)
  const [signUpOpen, setSignUpOpen] = useState(false)
  const [serviceOpen, setServiceOpen] = useState<Service | null>(null)
  const [showAll, setShowAll] = useState(false)
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [compact, setCompact] = useState(false)
  const [signedIn, setSignedIn] = useState(false)
  const [assistantQuestion, setAssistantQuestion] = useState('')
  const [assistantReply, setAssistantReply] = useState('')
  const [apiServices, setApiServices] = useState<{ id: number; slug: string; name: string }[]>([])
  const [apiError, setApiError] = useState('')
  const [authError, setAuthError] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [bookingMessage, setBookingMessage] = useState('')
  const [accountType, setAccountType] = useState<'customer' | 'provider'>('customer')
  const [registration, setRegistration] = useState({
    first_name: '', last_name: '', phone: '', business_name: '',
    business_address: '', city: '', experience: '', description: '',
  })
  const [registrationError, setRegistrationError] = useState('')
  const [profileOpen, setProfileOpen] = useState(false)
  const [profileError, setProfileError] = useState('')
  const [profile, setProfile] = useState({ first_name: '', last_name: '', phone: '', avatar_data: '' })
  const [selectedItem, setSelectedItem] = useState('')
  const [forgotOpen, setForgotOpen] = useState(false)
  const [forgotEmail, setForgotEmail] = useState('')
  const [forgotMessage, setForgotMessage] = useState('')
  const [bookingDetails, setBookingDetails] = useState({ full_name: '', phone: '', alternate_phone: '', email: '' })
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState('')
  const [reviewMessage, setReviewMessage] = useState('')

  useEffect(() => {
    const timer = window.setTimeout(() => setShowSplash(false), 3500)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    getServices().then((data) => {
      const servicesFromApi = Array.isArray(data) ? data : data.results
      setApiServices(servicesFromApi)
    }).catch(() => {
      setApiError('Showing demo services. Start the API to load live services.')
    })
  }, [])

  const filteredServices = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    const matches = services.filter((service) =>
      `${service.title} ${service.description} ${service.tags.join(' ')}`
        .toLowerCase().includes(normalized),
    )
    return showAll || normalized ? matches : matches.slice(0, 6)
  }, [query, showAll])

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setLocation('Location unavailable')
      setLocationOpen(false)
      return
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation(`${position.coords.latitude.toFixed(2)}, ${position.coords.longitude.toFixed(2)}`)
        setLocationOpen(false)
      },
      () => {
        setLocation('Location permission denied')
        setLocationOpen(false)
      },
    )
  }

  const openService = (service: Service) => {
    setServiceOpen(service)
    setAssistantOpen(false)
  }

  const handleSignIn = async () => {
    setAuthError('')
    try {
      await login(email, password)
      const user = await getCurrentUser()
      setProfile({ first_name: user.first_name, last_name: user.last_name, phone: user.phone, avatar_data: user.avatar_data })
      setSignedIn(true)
      setSignInOpen(false)
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Sign in failed.')
    }
  }

  const updateRegistration = (field: string, value: string) => {
    setRegistration((current) => ({ ...current, [field]: value }))
  }

  const handleSignUp = async () => {
    setRegistrationError('')
    if (password.length < 8 || password !== confirmPassword) {
      setRegistrationError(password.length < 8 ? 'Password must be at least 8 characters.' : 'Passwords do not match.')
      return
    }
    try {
      await registerAccount({
        email,
        password,
        first_name: registration.first_name,
        last_name: registration.last_name,
        phone: registration.phone,
        account_type: accountType,
        ...(accountType === 'provider' ? {
          business_name: registration.business_name,
          business_address: registration.business_address,
          city: registration.city,
          experience: Number(registration.experience) || 0,
          description: registration.description,
        } : {}),
      })
      setSignUpOpen(false)
      setSignInOpen(true)
      setAuthError('Account created. Sign in to continue.')
    } catch (error) {
      setRegistrationError(error instanceof Error ? error.message : 'Registration failed.')
    }
  }

  const openProfile = async () => {
      setProfileError('')
      if (!signedIn) {
        setSignInOpen(true)
        return
      }
      try {
        const user = await getCurrentUser()
        setProfile({ first_name: user.first_name, last_name: user.last_name, phone: user.phone, avatar_data: user.avatar_data })
        setProfileOpen(true)
      } catch (error) {
        setProfileError(error instanceof Error ? error.message : 'Could not load your profile.')
      }
    }

  const saveProfile = async () => {
      try {
        const user = await updateCurrentUser(profile)
        setProfile({ first_name: user.first_name, last_name: user.last_name, phone: user.phone, avatar_data: user.avatar_data })
        setProfileOpen(false)
      } catch (error) {
        setProfileError(error instanceof Error ? error.message : 'Could not save your profile.')
      }
    }

  const selectAvatar = (file: File) => {
      const reader = new FileReader()
      reader.onload = () => setProfile((current) => ({ ...current, avatar_data: String(reader.result) }))
      reader.readAsDataURL(file)
  }

  const handleBooking = async (serviceName = selectedItem) => {
    if (!signedIn) {
      setServiceOpen(null)
      setSignInOpen(true)
      return
    }
    const apiService = apiServices.find((item) => item.name.toLowerCase() === serviceName.toLowerCase())
    if (!apiService) {
      setBookingMessage('This service is not available right now. Please try another service.')
      return
    }
    if (!bookingDetails.full_name || !bookingDetails.phone || !bookingDetails.email) {
      setBookingMessage('Full name, phone number, and confirmation email are required.')
      return
    }
    try {
      await createBooking(apiService.id, new Date(Date.now() + 86400000).toISOString(), {
        ...bookingDetails,
        payment_method: serviceOpen?.id === 'travel' ? 'unavailable' : 'cash_on_delivery',
      })
      setBookingMessage('Booking confirmed. Demo email and SMS notifications have been queued.')
    } catch (error) {
      setBookingMessage(error instanceof Error ? error.message : 'Booking could not be created.')
    }
  }

  const handlePasswordReset = async () => {
      setForgotMessage('')
      try {
        const response = await requestPasswordReset(forgotEmail)
        setForgotMessage(response.detail)
      } catch (error) {
        const message = error instanceof Error ? error.message : 'No account was found with this email.'
        setForgotMessage(message)
        if (message.toLowerCase().includes('not found') || message.toLowerCase().includes('account')) {
          window.setTimeout(() => {
            setForgotOpen(false)
            setSignUpOpen(true)
          }, 1800)
        }
      }
    }

  const handleReview = async () => {
      const apiService = apiServices.find((item) => item.name.toLowerCase() === selectedItem.toLowerCase())
      if (!apiService) {
        setReviewMessage('Reviews will be available when this service is connected.')
        return
      }
      try {
        await createReview(apiService.id, reviewRating, reviewComment)
        setReviewMessage('Thanks! Your review was submitted.')
        setReviewComment('')
      } catch (error) {
        setReviewMessage(error instanceof Error ? error.message : 'Review could not be submitted.')
    }
  }

  if (showSplash) {
    return <main className="splash"><div className="splash-orbit orbit-one" /><div className="splash-orbit orbit-two" /><div className="brand-mark">O</div><p className="eyebrow">One destination. Every possibility.</p><h1>one<span>hub</span></h1><div className="loading-line"><span /></div></main>
  }

  return (
    <div className={`app-shell ${theme}-theme ${compact ? 'compact-layout' : ''}`}>
      <header className="topbar">
        <a className="brand" href="#top" aria-label="OneHub home"><span>O</span> onehub</a>
        <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
          <a href="#services" onClick={() => setMenuOpen(false)}>Explore</a>
          <a href="#how-it-works" onClick={() => setMenuOpen(false)}>How it works</a>
          <a href="#providers" onClick={() => setMenuOpen(false)}>For providers</a>
        </nav>
        <div className="topbar-actions">
          <div className="theme-controls" aria-label="Display preferences">
            <button className={theme === 'light' ? 'selected' : ''} onClick={() => setTheme('light')} aria-label="Light theme"><Sun size={15} /></button>
            <button className={theme === 'dark' ? 'selected' : ''} onClick={() => setTheme('dark')} aria-label="Dark theme"><Moon size={15} /></button>
            <button className={compact ? 'selected' : ''} onClick={() => setCompact((value) => !value)} aria-label="Toggle mobile view"><Menu size={15} /></button>
          </div>
          <button className="icon-button mobile-menu" onClick={() => setMenuOpen((open) => !open)} aria-label="Toggle menu"><Menu size={20} /></button>
          <button className="signin-button" onClick={() => setSignInOpen(true)}>{signedIn ? 'Signed in' : 'Sign in'}</button>
          <button className="avatar" onClick={openProfile}>{profile.avatar_data ? <img src={profile.avatar_data} alt="Profile" /> : signedIn ? (profile.first_name[0] ?? 'U') : '?'}</button>
        </div>
      </header>

      <main id="top">
        <section className="hero-section">
          <div className="hero-copy">
            <div className="status-pill"><span className="status-dot" /> Your world, simplified</div>
            <h1>Everything you need.<br /><em>One place.</em></h1>
            <p>Discover services, make bookings, get things done and live a little easier with OneHub.</p>
            <div className="search-box"><Search size={21} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="What are you looking for today?" aria-label="Search services" /><kbd>⌘ K</kbd></div>
            <div className="hero-meta"><button onClick={() => setLocationOpen(true)}><MapPin size={15} /> {location}</button><span><Clock3 size={15} /> Available 24/7</span></div>
          </div>
          <div className="hero-art" aria-hidden="true"><div className="art-glow" /><div className="art-card card-main"><Sparkles size={20} /><strong>Good morning, {profile.first_name || 'there'}</strong><span>What can we help you with?</span></div></div>
        </section>

        <section className="section services-section" id="services">
          <div className="section-heading"><div><p className="eyebrow">Explore OneHub</p><h2>What can we help with?</h2></div><button className="text-button" onClick={() => setShowAll((value) => !value)}>{showAll ? 'Show less' : 'View all services'} <ArrowRight size={16} /></button></div>
          {apiError && <p className="api-notice">{apiError}</p>}
          <div className="service-grid">{filteredServices.map((service) => { const Icon = service.icon; return <button className="service-card" key={service.id} onClick={() => openService(service)}><div className={`service-icon ${service.color}`}><Icon size={23} /></div><div className="service-card-copy"><h3>{service.title}</h3><p>{service.description}</p></div><ChevronRight className="card-arrow" size={19} /></button> })}</div>
          {filteredServices.length === 0 && <div className="empty-search">No services match “{query}”. Try food, travel, doctor or shopping.</div>}
        </section>

        <section className="section quick-section" id="how-it-works">
          <div className="section-heading"><div><p className="eyebrow">Built for real life</p><h2>Popular right now</h2></div><span className="live-label"><span className="status-dot" /> Live in your area</span></div>
          <div className="quick-grid"><div className="quick-card sunset"><span>Weekend plans</span><strong>Find something<br />fun to do</strong><button onClick={() => openService(services[4])}>Explore events <ArrowRight size={14} /></button></div><div className="quick-card mint"><span>For your wellbeing</span><strong>Make time<br />for yourself</strong><button onClick={() => openService(services[3])}>Book care <ArrowRight size={14} /></button></div><div className="quick-card dark-card" id="providers"><span>Grow with OneHub</span><strong>Offer your<br />services</strong><button onClick={() => { setAccountType('provider'); setSignUpOpen(true) }}>Become a provider <ArrowRight size={14} /></button></div></div>
        </section>
        <section className="section reviews-section">
          <div className="section-heading"><div><p className="eyebrow">Community voices</p><h2>What people say about OneHub</h2></div><span className="live-label">★★★★★ 4.8 average</span></div>
          <div className="review-cards"><article><strong>“Simple and genuinely useful.”</strong><p>“I booked dinner and a doctor appointment from one place. The experience is clear and fast.”</p><span>— Priya S.</span></article><article><strong>“A better way to get things done.”</strong><p>“The service discovery makes everyday planning much less stressful.”</p><span>— Arjun M.</span></article><article><strong>“Everything feels connected.”</strong><p>“I can manage my bookings and profile without jumping between apps.”</p><span>— Neha R.</span></article></div>
        </section>
      </main>
      <footer><span>© 2026 OneHub. All rights reserved.</span><span>Made for everyday life.</span></footer>
      <button className="floating-assistant" onClick={() => setAssistantOpen(true)} aria-label="Open AI assistant"><Bot size={23} /><span>Ask OneHub</span></button>

      {locationOpen && <div className="modal-backdrop"><div className="location-modal"><div className="location-icon"><MapPin size={25} /></div><p className="eyebrow">Welcome to OneHub</p><h2>Make it personal</h2><p>Allow location access to see services, delivery times and providers near you.</p><button className="primary-action" onClick={requestLocation}>Allow location access <ArrowRight size={17} /></button><button className="secondary-action" onClick={() => setLocationOpen(false)}>Not now</button></div></div>}
      {signInOpen && <div className="modal-backdrop" onClick={() => setSignInOpen(false)}><div className="signin-modal" onClick={(event) => event.stopPropagation()}><button className="close-modal" onClick={() => setSignInOpen(false)}><X size={19} /></button><p className="eyebrow">Your OneHub account</p><h2>Welcome back</h2><p>Sign in with your email or phone number.</p><input value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email or phone number" /><input value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password" type="password" />{authError && <p className="form-error">{authError}</p>}<button className="primary-action" onClick={handleSignIn}>Sign in <ArrowRight size={17} /></button><button className="form-link" onClick={() => { setSignInOpen(false); setForgotOpen(true); setForgotMessage('') }}>Forgot password?</button><button className="form-link" onClick={() => { setSignInOpen(false); setSignUpOpen(true); setAuthError('') }}>New to OneHub? Create an account</button></div></div>}
      {forgotOpen && <div className="modal-backdrop" onClick={() => setForgotOpen(false)}><div className="signin-modal" onClick={(event) => event.stopPropagation()}><button className="close-modal" onClick={() => setForgotOpen(false)}><X size={19} /></button><p className="eyebrow">Account recovery</p><h2>Reset your password</h2><p>Enter your registered email. We will send a secure reset link if an account exists.</p><input value={forgotEmail} onChange={(event) => setForgotEmail(event.target.value)} placeholder="Registered email" type="email" />{forgotMessage && <p className="form-error">{forgotMessage}</p>}<button className="primary-action" onClick={handlePasswordReset}>Send reset link <ArrowRight size={17} /></button><button className="form-link" onClick={() => { setForgotOpen(false); setSignUpOpen(true) }}>I do not have an account</button></div></div>}
      {signUpOpen && <div className="modal-backdrop" onClick={() => setSignUpOpen(false)}><div className="signin-modal signup-modal" onClick={(event) => event.stopPropagation()}><button className="close-modal" onClick={() => setSignUpOpen(false)}><X size={19} /></button><p className="eyebrow">Join OneHub</p><h2>Create your account</h2><p>Choose how you want to use OneHub today.</p><div className="account-type-toggle"><button className={accountType === 'customer' ? 'active' : ''} onClick={() => setAccountType('customer')}>Customer</button><button className={accountType === 'provider' ? 'active' : ''} onClick={() => setAccountType('provider')}>Provider</button></div><div className="form-grid"><input value={registration.first_name} onChange={(event) => updateRegistration('first_name', event.target.value)} placeholder="First name" /><input value={registration.last_name} onChange={(event) => updateRegistration('last_name', event.target.value)} placeholder="Last name" /></div><input value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email address" type="email" /><input value={registration.phone} onChange={(event) => updateRegistration('phone', event.target.value)} placeholder="Phone number" /><input value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password (8+ characters)" type="password" /><input value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Confirm password" type="password" />{accountType === 'provider' && <><input value={registration.business_name} onChange={(event) => updateRegistration('business_name', event.target.value)} placeholder="Business name" /><input value={registration.business_address} onChange={(event) => updateRegistration('business_address', event.target.value)} placeholder="Business address" /><div className="form-grid"><input value={registration.city} onChange={(event) => updateRegistration('city', event.target.value)} placeholder="City" /><input value={registration.experience} onChange={(event) => updateRegistration('experience', event.target.value)} placeholder="Experience (years)" type="number" /></div><textarea value={registration.description} onChange={(event) => updateRegistration('description', event.target.value)} placeholder="Describe your services" rows={3} /></>}{registrationError && <p className="form-error">{registrationError}</p>}<button className="primary-action" onClick={handleSignUp}>Create account <ArrowRight size={17} /></button><button className="form-link" onClick={() => { setSignUpOpen(false); setSignInOpen(true) }}>Already have an account? Sign in</button></div></div>}
      {assistantOpen && <div className="modal-backdrop" onClick={() => setAssistantOpen(false)}><div className="assistant-modal" onClick={(event) => event.stopPropagation()}><button className="close-modal" onClick={() => setAssistantOpen(false)}><X size={19} /></button><div className="assistant-orb"><Bot size={25} /></div><p className="eyebrow">OneHub AI</p><h2>What can I help you find?</h2><p>Try “find a doctor near me” or “book a movie for tonight”.</p><div className="assistant-input"><input autoFocus value={assistantQuestion} onChange={(event) => setAssistantQuestion(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') setAssistantReply(`I found the best ${assistantQuestion || 'services'} for you below.`) }} placeholder="Tell me what you need..." /><button aria-label="Send" onClick={() => setAssistantReply(`I found the best ${assistantQuestion || 'services'} for you below.`)}><ArrowRight size={18} /></button></div>{assistantReply && <p className="assistant-reply">{assistantReply}</p>}<div className="suggestions"><button onClick={() => { setQuery('doctor'); setAssistantReply('Showing trusted doctors and clinics near you.') }}>Find a doctor nearby</button><button onClick={() => { setQuery('food'); setAssistantReply('Showing food and dining options near you.') }}>Find dinner nearby</button><button onClick={() => { setQuery('travel'); setAssistantReply('Showing travel ideas and stays for your next trip.') }}>Plan a weekend trip</button></div></div></div>}
      {profileOpen && <div className="modal-backdrop" onClick={() => setProfileOpen(false)}><div className="signin-modal profile-modal" onClick={(event) => event.stopPropagation()}><button className="close-modal" onClick={() => setProfileOpen(false)}><X size={19} /></button><p className="eyebrow">Your OneHub account</p><h2>My profile</h2><div className="profile-photo">{profile.avatar_data ? <img src={profile.avatar_data} alt="Your profile" /> : profile.first_name[0] || 'U'}</div><label className="upload-label">Change profile photo<input type="file" accept="image/*" onChange={(event) => { const file = event.target.files?.[0]; if (file) selectAvatar(file) }} /></label><div className="form-grid"><input value={profile.first_name} onChange={(event) => setProfile({ ...profile, first_name: event.target.value })} placeholder="First name" /><input value={profile.last_name} onChange={(event) => setProfile({ ...profile, last_name: event.target.value })} placeholder="Last name" /></div><input value={profile.phone} onChange={(event) => setProfile({ ...profile, phone: event.target.value })} placeholder="Phone number" />{profileError && <p className="form-error">{profileError}</p>}<button className="primary-action" onClick={saveProfile}>Save profile <ArrowRight size={17} /></button></div></div>}
      {serviceOpen && <div className="modal-backdrop" onClick={() => setServiceOpen(null)}><div className="service-modal" onClick={(event) => event.stopPropagation()}><button className="close-modal" onClick={() => setServiceOpen(null)}><X size={19} /></button><p className="eyebrow">OneHub services</p><h2>{serviceOpen.title}</h2><p>{serviceOpen.description}</p><div className="demo-list">{demoData[serviceOpen.id].map((item, index) => <div className="demo-item" key={item}><span>{index + 1}</span><strong>{item}</strong><button onClick={() => setSelectedItem(item)}>Select <ChevronRight size={16} /></button></div>)}</div>{selectedItem && <div className="booking-form"><h3>Confirm {selectedItem}</h3><div className="form-grid"><input value={bookingDetails.full_name} onChange={(event) => setBookingDetails({ ...bookingDetails, full_name: event.target.value })} placeholder="Full name" /><input value={bookingDetails.phone} onChange={(event) => setBookingDetails({ ...bookingDetails, phone: event.target.value })} placeholder="Phone number" /></div><div className="form-grid"><input value={bookingDetails.alternate_phone} onChange={(event) => setBookingDetails({ ...bookingDetails, alternate_phone: event.target.value })} placeholder="Alternative number" /><input value={bookingDetails.email} onChange={(event) => setBookingDetails({ ...bookingDetails, email: event.target.value })} placeholder="Confirmation email" type="email" /></div><p className="payment-note">{serviceOpen.id === 'travel' ? 'Flight payment gateway is currently unavailable. Booking will be saved as pending.' : 'Payment method: Cash on delivery / pay at service.'}</p><button className="primary-action" onClick={() => { void handleBooking(selectedItem) }}>Confirm booking <ArrowRight size={17} /></button></div>}{bookingMessage && <p className="booking-message">{bookingMessage}</p>}<div className="review-box"><h3>Leave a review</h3><select value={reviewRating} onChange={(event) => setReviewRating(Number(event.target.value))}>{[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} stars</option>)}</select><textarea value={reviewComment} onChange={(event) => setReviewComment(event.target.value)} placeholder="Share your experience" rows={2} /><button className="secondary-action" onClick={handleReview}>Submit review</button>{reviewMessage && <p className="booking-message">{reviewMessage}</p>}</div></div></div>}
    </div>
  )
}

export default App
