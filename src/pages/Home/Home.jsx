import React from 'react';
import { Link } from 'react-router-dom';
import { Plane, Hotel, Car, Package, Shield, Bell, Star, ArrowRight, Globe, Zap, Clock } from 'lucide-react';

const FEATURES = [
  { icon: <Globe size={28} />, title: 'Global Flights', desc: 'Search and book flights to any destination worldwide with real-time pricing.' },
  { icon: <Zap size={28} />, title: 'Smart Bundles', desc: 'Auto-suggested hotel and car when your stay is more than 1 day. Save time and money.' },
  { icon: <Shield size={28} />, title: 'Secure Booking', desc: 'End-to-end encrypted payments with instant confirmation notifications.' },
  { icon: <Clock size={28} />, title: 'Real-Time Updates', desc: 'Live booking status, flight changes, and instant notifications via Firebase.' },
];

const DESTINATIONS = [
  { city: 'London', country: 'UK', emoji: '🇬🇧', price: 650 },
  { city: 'Paris', country: 'France', emoji: '🇫🇷', price: 420 },
  { city: 'Dubai', country: 'UAE', emoji: '🇦🇪', price: 520 },
  { city: 'Tokyo', country: 'Japan', emoji: '🇯🇵', price: 870 },
  { city: 'Sydney', country: 'Australia', emoji: '🦘', price: 980 },
  { city: 'Rome', country: 'Italy', emoji: '🇮🇹', price: 380 },
];

const Home = () => {
  return (
    <div>
      {/* ── Hero ── */}
      <div className="hero" style={{ padding: '100px 24px 80px', minHeight: '75vh', display: 'flex', alignItems: 'center' }}>
        <div className="hero-content" style={{ width: '100%' }}>
          {/* Badge */}
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', borderRadius: 999, padding: '6px 16px', fontSize: 13, fontWeight: 600, color: '#fff', marginBottom: 24, border: '1px solid rgba(255,255,255,0.2)' }}>
            <Star size={14} />
            Trusted by 2M+ travelers worldwide
          </div>

          <h1 className="heading-xl" style={{ color: '#fff', marginBottom: 20, lineHeight: 1.15 }}>
            Book Flights,<br/>Hotels & Cars —<br/>
            <span style={{ background: 'linear-gradient(135deg, #fbbf24, #f59e0b)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              All in One Place.
            </span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 20, maxWidth: 500, margin: '0 auto 40px', lineHeight: 1.6 }}>
            The smartest way to plan your journey. Our AI automatically suggests hotels and cars for long trips.
          </p>

          {/* CTA buttons */}
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/flights" className="btn btn-lg" style={{ background: '#fff', color: '#1e40af', fontWeight: 700, boxShadow: '0 8px 32px rgba(0,0,0,0.3)' }}>
              <Plane size={20} /> Search Flights <ArrowRight size={16} />
            </Link>
            <Link to="/hotels" className="btn btn-lg btn-ghost" style={{ borderColor: 'rgba(255,255,255,0.3)', color: '#fff' }}>
              <Hotel size={18} /> Browse Hotels
            </Link>
          </div>

          {/* Quick stats */}
          <div style={{ display: 'flex', gap: 40, justifyContent: 'center', marginTop: 56, flexWrap: 'wrap' }}>
            {[['2M+', 'Travelers'], ['180+', 'Countries'], ['50K+', 'Flights'], ['99.9%', 'Uptime']].map(([val, label]) => (
              <div key={label} style={{ textAlign: 'center', color: '#fff' }}>
                <div style={{ fontSize: 28, fontWeight: 800, fontFamily: 'Outfit' }}>{val}</div>
                <div style={{ fontSize: 13, opacity: 0.7 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Quick Access ── */}
      <div style={{ background: 'var(--bg-surface)', padding: '32px 24px' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
            {[
              { icon: <Plane size={20} />, label: 'Flights', sub: 'International routes', to: '/flights', color: 'var(--brand-primary)' },
              { icon: <Hotel size={20} />, label: 'Hotels', sub: 'Best deals worldwide', to: '/hotels', color: 'var(--success)' },
              { icon: <Car size={20} />, label: 'Car Rentals', sub: 'Explore freely', to: '/cars', color: 'var(--warning)' },
              { icon: <Package size={20} />, label: 'Bundles', sub: 'Flight + Hotel + Car', to: '/bundle', color: 'var(--brand-secondary)' },
            ].map((item) => (
              <Link key={item.label} to={item.to} style={{
                display: 'flex', alignItems: 'center', gap: 14,
                background: 'var(--bg-card)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius-lg)', padding: '18px 20px',
                transition: 'var(--transition-slow)',
              }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = item.color; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = ''; }}
              >
                <div style={{ width: 44, height: 44, borderRadius: 10, background: `${item.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: item.color }}>{item.icon}</div>
                <div>
                  <div style={{ fontWeight: 700 }}>{item.label}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{item.sub}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* ── Top Destinations ── */}
      <div style={{ padding: '64px 24px' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 40 }}>
            <h2 className="heading-lg">Top Destinations</h2>
            <p className="text-secondary mt-2">Explore the world's most popular routes</p>
          </div>
          <div className="grid-3">
            {DESTINATIONS.map((d) => (
              <Link key={d.city} to="/flights" style={{ display: 'block' }}>
                <div style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-lg)',
                  padding: 24,
                  transition: 'var(--transition-slow)',
                  cursor: 'pointer',
                }}
                  onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = 'var(--shadow-glow)'; e.currentTarget.style.borderColor = 'rgba(37,99,235,0.4)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; e.currentTarget.style.borderColor = 'var(--border)'; }}
                >
                  <div style={{ fontSize: 48, marginBottom: 12 }}>{d.emoji}</div>
                  <div style={{ fontWeight: 800, fontSize: 20, fontFamily: 'Outfit', marginBottom: 4 }}>{d.city}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 12 }}>{d.country}</div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>From</span>
                    <span style={{ fontWeight: 800, color: 'var(--brand-secondary)', fontSize: 18 }}>${d.price}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* ── Features ── */}
      <div style={{ background: 'var(--bg-surface)', padding: '64px 24px' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <h2 className="heading-lg">Why Choose SkyBook?</h2>
            <p className="text-secondary mt-2">Built for modern travelers</p>
          </div>
          <div className="grid-4">
            {FEATURES.map((f) => (
              <div key={f.title} style={{ textAlign: 'center', padding: '24px 16px' }}>
                <div style={{ width: 60, height: 60, borderRadius: 16, background: 'rgba(37,99,235,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', color: 'var(--brand-primary)' }}>{f.icon}</div>
                <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 8 }}>{f.title}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: 13, lineHeight: 1.6 }}>{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── CTA ── */}
      <div style={{ padding: '64px 24px', textAlign: 'center', background: 'var(--brand-gradient)' }}>
        <h2 className="heading-lg" style={{ color: '#fff', marginBottom: 12 }}>Ready to Fly?</h2>
        <p style={{ color: 'rgba(255,255,255,0.8)', marginBottom: 32, fontSize: 16 }}>Join millions of travelers who trust SkyBook for their journeys.</p>
        <Link to="/register" className="btn btn-lg" style={{ background: '#fff', color: '#1e40af', fontWeight: 700, boxShadow: '0 8px 32px rgba(0,0,0,0.2)' }}>
          Get Started Free <ArrowRight size={18} />
        </Link>
      </div>

      {/* Footer */}
      <footer style={{ background: 'var(--bg-dark)', borderTop: '1px solid var(--border)', padding: '32px 24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
        <div style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: 20, background: 'var(--brand-gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: 8 }}>SkyBook</div>
        <p>© 2025 SkyBook. Built with React + Firebase. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Home;
